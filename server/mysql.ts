import mysql, { Pool, PoolConnection, RowDataPacket } from "mysql2/promise";

export interface MysqlStoreDbState {
  products: any[];
  categories: any[];
  coupons: any[];
  banners: any[];
  orders: any[];
  licenseKeys: any[];
  licenseHistory: any[];
  resellers: any[];
  walletTransactions: any[];
  updatedAt: string | null;
}

let poolInstance: Pool | null = null;

function parseMysqlUrl(rawUrl: string): {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  sslEnabled: boolean;
} | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "mysql:" && parsed.protocol !== "mysql2:") return null;
    const host = parsed.hostname || "";
    const port = parsed.port ? parseInt(parsed.port, 10) || 3306 : 3306;
    const user = parsed.username ? decodeURIComponent(parsed.username) : "";
    const password = parsed.password ? decodeURIComponent(parsed.password) : "";
    const database = parsed.pathname ? decodeURIComponent(parsed.pathname.replace(/^\/+/, "")) : "";
    const sslParam = (parsed.searchParams.get("ssl") || parsed.searchParams.get("ssl-mode") || "").toLowerCase();
    const sslEnabled = sslParam === "true" || sslParam === "1" || sslParam === "required";
    if (!host || !user || !database) return null;
    return { host, port, user, password, database, sslEnabled };
  } catch {
    return null;
  }
}

function getMysqlConfig() {
  const rawUrl = (process.env.DATABASE_URL || "").trim();
  const hasDatabaseUrl = rawUrl.length > 0;
  const fromUrl = hasDatabaseUrl ? parseMysqlUrl(rawUrl) : null;
  const hasExplicitMysql = Boolean(
    (process.env.MYSQL_HOST || "").trim() &&
    (process.env.MYSQL_USER || "").trim() &&
    (process.env.MYSQL_DATABASE || "").trim()
  );

  const host = (process.env.MYSQL_HOST || "").trim() || fromUrl?.host || "";
  const user = (process.env.MYSQL_USER || "").trim() || fromUrl?.user || "";
  const password = process.env.MYSQL_PASSWORD !== undefined && process.env.MYSQL_PASSWORD !== ""
    ? process.env.MYSQL_PASSWORD
    : (fromUrl?.password || "");
  const database = (process.env.MYSQL_DATABASE || "").trim() || fromUrl?.database || "";
  const port = parseInt(process.env.MYSQL_PORT || "", 10) || fromUrl?.port || 3306;
  const sslEnabled = process.env.MYSQL_SSL !== undefined && process.env.MYSQL_SSL !== ""
    ? String(process.env.MYSQL_SSL).toLowerCase() === "true"
    : Boolean(fromUrl?.sslEnabled);

  const configSource: "MYSQL_*" | "DATABASE_URL" | "none" = hasExplicitMysql
    ? "MYSQL_*"
    : fromUrl
    ? "DATABASE_URL"
    : "none";

  const parseError = !hasExplicitMysql && hasDatabaseUrl && !fromUrl
    ? "DATABASE_URL is present but could not be parsed as mysql:// or mysql2:// (check protocol or URL-encode special characters in password)."
    : undefined;

  return { host, port, user, password, database, sslEnabled, configSource, hasDatabaseUrl, parseError };
}

export function isMysqlConfigured(): boolean {
  const cfg = getMysqlConfig();
  return Boolean(cfg.host && cfg.user && cfg.database);
}

export function getMysqlPool(): Pool | null {
  if (!isMysqlConfigured()) return null;
  if (poolInstance) return poolInstance;

  const cfg = getMysqlConfig();
  poolInstance = mysql.createPool({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4",
    ...(cfg.sslEnabled ? { ssl: { rejectUnauthorized: false } } : {})
  });
  return poolInstance;
}

function safeJsonParse<T>(raw: any, fallback: T): T {
  if (raw === null || raw === undefined || raw === "") return fallback;
  if (typeof raw === "object") return raw as T;
  try {
    return JSON.parse(String(raw)) as T;
  } catch {
    return fallback;
  }
}

function toMysqlDateTime(value: any): string {
  const d = value ? new Date(value) : new Date();
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().slice(0, 19).replace("T", " ");
  }
  return d.toISOString().slice(0, 19).replace("T", " ");
}

function toIsoString(value: any): string {
  if (!value) return new Date().toISOString();
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

export async function testMysqlConnection(): Promise<{
  configured: boolean;
  connected: boolean;
  configSource: "MYSQL_*" | "DATABASE_URL" | "none";
  hasDatabaseUrl: boolean;
  host?: string;
  database?: string;
  tables?: string[];
  error?: string;
}> {
  const cfg = getMysqlConfig();
  if (!isMysqlConfigured()) {
    return {
      configured: false,
      connected: false,
      configSource: cfg.configSource,
      hasDatabaseUrl: cfg.hasDatabaseUrl,
      error: cfg.parseError || "No DATABASE_URL or MYSQL_HOST/MYSQL_USER/MYSQL_DATABASE found in server environment."
    };
  }
  const pool = getMysqlPool();
  if (!pool) {
    return {
      configured: false,
      connected: false,
      configSource: cfg.configSource,
      hasDatabaseUrl: cfg.hasDatabaseUrl,
      error: "Failed to initialize MySQL connection pool."
    };
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>("SHOW TABLES");
    const tables = rows.map((r) => String(Object.values(r)[0]));
    return {
      configured: true,
      connected: true,
      configSource: cfg.configSource,
      hasDatabaseUrl: cfg.hasDatabaseUrl,
      host: cfg.host,
      database: cfg.database,
      tables
    };
  } catch (err: any) {
    return {
      configured: true,
      connected: false,
      configSource: cfg.configSource,
      hasDatabaseUrl: cfg.hasDatabaseUrl,
      host: cfg.host,
      database: cfg.database,
      error: err?.message || "MySQL connection failed"
    };
  }
}

const MYSQL_TABLE_DDL: string[] = [
  `CREATE TABLE IF NOT EXISTS \`categories\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(100) NOT NULL,
    \`name\` VARCHAR(180) NOT NULL,
    \`slug\` VARCHAR(180) DEFAULT NULL,
    \`description\` TEXT,
    \`type\` ENUM('software', 'hardware') NOT NULL DEFAULT 'software',
    \`item_count\` INT NOT NULL DEFAULT 0,
    \`total_stock\` INT NOT NULL DEFAULT 0,
    \`icon\` VARCHAR(120) DEFAULT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_categories_seq_id\` (\`seq_id\`),
    KEY \`idx_categories_slug\` (\`slug\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`products\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`name\` VARCHAR(255) NOT NULL,
    \`description\` TEXT,
    \`long_description\` LONGTEXT,
    \`category\` ENUM('software', 'hardware') NOT NULL DEFAULT 'software',
    \`brand_category\` VARCHAR(180) DEFAULT NULL,
    \`price\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`original_price\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`image\` TEXT,
    \`images_json\` LONGTEXT,
    \`rating\` DECIMAL(3,2) NOT NULL DEFAULT 4.80,
    \`reviews_count\` INT NOT NULL DEFAULT 0,
    \`stock\` INT NOT NULL DEFAULT 0,
    \`specs_json\` LONGTEXT,
    \`features_json\` LONGTEXT,
    \`bulk_tiers_json\` LONGTEXT,
    \`installer_url\` TEXT,
    \`license_required\` TINYINT(1) NOT NULL DEFAULT 1,
    \`b2b_only\` TINYINT(1) NOT NULL DEFAULT 0,
    \`featured\` TINYINT(1) NOT NULL DEFAULT 0,
    \`weight\` VARCHAR(80) DEFAULT NULL,
    \`dimensions\` VARCHAR(120) DEFAULT NULL,
    \`seo_title\` VARCHAR(255) DEFAULT NULL,
    \`seo_description\` TEXT,
    \`seo_keywords\` TEXT,
    \`cashback_redeem_per_key\` DECIMAL(10,2) DEFAULT NULL,
    \`cashback_mode\` VARCHAR(16) NOT NULL DEFAULT 'per_key',
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_products_seq_id\` (\`seq_id\`),
    KEY \`idx_products_brand_category\` (\`brand_category\`),
    KEY \`idx_products_category\` (\`category\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`users\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`username\` VARCHAR(120) DEFAULT NULL,
    \`name\` VARCHAR(180) NOT NULL DEFAULT '',
    \`email\` VARCHAR(191) NOT NULL,
    \`phone\` VARCHAR(40) DEFAULT NULL,
    \`password_hash\` VARCHAR(255) NOT NULL DEFAULT '',
    \`role\` ENUM('customer', 'b2b', 'admin') NOT NULL DEFAULT 'customer',
    \`address\` TEXT,
    \`company\` VARCHAR(220) DEFAULT NULL,
    \`gst_no\` VARCHAR(40) DEFAULT NULL,
    \`alternate_mobile\` VARCHAR(40) DEFAULT NULL,
    \`city\` VARCHAR(120) DEFAULT NULL,
    \`state\` VARCHAR(120) DEFAULT NULL,
    \`pin\` VARCHAR(20) DEFAULT NULL,
    \`cart_json\` LONGTEXT,
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_users_seq_id\` (\`seq_id\`),
    UNIQUE KEY \`uq_users_email\` (\`email\`),
    KEY \`idx_users_phone\` (\`phone\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`b2b_resellers\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`user_id\` VARCHAR(128) NOT NULL,
    \`email\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(180) NOT NULL,
    \`phone\` VARCHAR(40) DEFAULT NULL,
    \`alternate_phone\` VARCHAR(40) DEFAULT NULL,
    \`referral_code\` VARCHAR(64) NOT NULL,
    \`commission_rate\` DECIMAL(6,2) NOT NULL DEFAULT 10.00,
    \`wallet_balance\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`lifetime_earnings\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`status\` ENUM('active', 'pending', 'suspended') NOT NULL DEFAULT 'active',
    \`business_name\` VARCHAR(220) DEFAULT NULL,
    \`gstin\` VARCHAR(40) DEFAULT NULL,
    \`pan\` VARCHAR(30) DEFAULT NULL,
    \`business_address\` TEXT,
    \`pincode\` VARCHAR(20) DEFAULT NULL,
    \`city\` VARCHAR(120) DEFAULT NULL,
    \`state\` VARCHAR(120) DEFAULT NULL,
    \`verification_method\` ENUM('manual', 'gst_auto') NOT NULL DEFAULT 'manual',
    \`auto_verified_details_json\` LONGTEXT,
    \`joined_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`user_id\`),
    UNIQUE KEY \`uq_resellers_seq_id\` (\`seq_id\`),
    UNIQUE KEY \`uq_resellers_email\` (\`email\`),
    UNIQUE KEY \`uq_resellers_referral\` (\`referral_code\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`orders\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(100) NOT NULL,
    \`customer_email\` VARCHAR(191) NOT NULL,
    \`customer_name\` VARCHAR(180) NOT NULL DEFAULT 'Customer',
    \`customer_phone\` VARCHAR(40) DEFAULT NULL,
    \`customer_gst\` VARCHAR(40) DEFAULT NULL,
    \`customer_state\` VARCHAR(120) DEFAULT NULL,
    \`items_json\` LONGTEXT NOT NULL,
    \`subtotal\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`discount\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`total\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`coupon_code\` VARCHAR(64) DEFAULT NULL,
    \`payment_id\` VARCHAR(128) DEFAULT NULL,
    \`payment_status\` ENUM('paid', 'pending', 'failed') NOT NULL DEFAULT 'pending',
    \`shipping_status\` ENUM('not_applicable', 'pending', 'processing', 'shipped', 'out_for_delivery', 'delivered') NOT NULL DEFAULT 'not_applicable',
    \`tracking_id\` VARCHAR(128) DEFAULT NULL,
    \`courier_name\` VARCHAR(120) DEFAULT NULL,
    \`shipping_address\` TEXT,
    \`shipping_city\` VARCHAR(120) DEFAULT NULL,
    \`shipping_pin\` VARCHAR(20) DEFAULT NULL,
    \`opt_in_whatsapp\` TINYINT(1) NOT NULL DEFAULT 1,
    \`b2b_referral_code\` VARCHAR(64) DEFAULT NULL,
    \`b2b_commission_earned\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_orders_seq_id\` (\`seq_id\`),
    KEY \`idx_orders_email\` (\`customer_email\`),
    KEY \`idx_orders_created_at\` (\`created_at\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`license_keys\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`product_id\` VARCHAR(128) NOT NULL,
    \`product_name\` VARCHAR(255) NOT NULL DEFAULT '',
    \`license_key\` VARCHAR(255) NOT NULL,
    \`status\` ENUM('available', 'assigned', 'revoked', 'sold') NOT NULL DEFAULT 'available',
    \`assigned_to_email\` VARCHAR(191) DEFAULT NULL,
    \`assigned_order_id\` VARCHAR(100) DEFAULT NULL,
    \`assigned_at\` DATETIME DEFAULT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_license_keys_seq_id\` (\`seq_id\`),
    KEY \`idx_license_keys_product\` (\`product_id\`, \`status\`),
    KEY \`idx_license_keys_order\` (\`assigned_order_id\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`license_history\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`key_id\` VARCHAR(128) NOT NULL,
    \`key_string\` VARCHAR(255) NOT NULL,
    \`product_id\` VARCHAR(128) NOT NULL,
    \`product_name\` VARCHAR(255) NOT NULL DEFAULT '',
    \`action\` ENUM('Created', 'Assigned', 'Revoked', 'Reactivated', 'Imported') NOT NULL DEFAULT 'Created',
    \`details\` TEXT,
    \`timestamp\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_license_history_seq_id\` (\`seq_id\`),
    KEY \`idx_license_history_ts\` (\`timestamp\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`wallet_transactions\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`reseller_id\` VARCHAR(128) NOT NULL,
    \`type\` ENUM('commission', 'withdrawal', 'admin_adjustment', 'topup', 'cashback') NOT NULL DEFAULT 'admin_adjustment',
    \`amount\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`cashback_bonus\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`payment_ref\` VARCHAR(128) DEFAULT NULL,
    \`status\` ENUM('completed', 'pending', 'failed') NOT NULL DEFAULT 'pending',
    \`description\` TEXT,
    \`order_id\` VARCHAR(100) DEFAULT NULL,
    \`payout_details_json\` LONGTEXT,
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_wallet_tx_seq_id\` (\`seq_id\`),
    KEY \`idx_wallet_tx_reseller\` (\`reseller_id\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`coupons\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`code\` VARCHAR(64) NOT NULL,
    \`discount_type\` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
    \`value\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`min_spend\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`expiry_date\` VARCHAR(40) DEFAULT NULL,
    \`start_date\` VARCHAR(40) DEFAULT NULL,
    \`end_date\` VARCHAR(40) DEFAULT NULL,
    \`usage_limit\` INT DEFAULT NULL,
    \`usage_count\` INT NOT NULL DEFAULT 0,
    \`active\` TINYINT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (\`code\`),
    UNIQUE KEY \`uq_coupons_seq_id\` (\`seq_id\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`banners\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`title\` VARCHAR(255) NOT NULL DEFAULT '',
    \`subtitle\` TEXT,
    \`image\` TEXT,
    \`desktop_image\` TEXT,
    \`tablet_image\` TEXT,
    \`mobile_image\` TEXT,
    \`link_text\` VARCHAR(120) DEFAULT NULL,
    \`link_url\` TEXT,
    \`position\` VARCHAR(100) DEFAULT 'Homepage Slider',
    \`theme_color\` VARCHAR(80) DEFAULT NULL,
    \`name\` VARCHAR(180) DEFAULT NULL,
    \`start_date\` VARCHAR(40) DEFAULT NULL,
    \`end_date\` VARCHAR(40) DEFAULT NULL,
    \`active\` TINYINT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_banners_seq_id\` (\`seq_id\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`order_items\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`order_id\` VARCHAR(100) NOT NULL,
    \`product_id\` VARCHAR(128) NOT NULL,
    \`product_name\` VARCHAR(255) NOT NULL,
    \`category\` VARCHAR(120) DEFAULT NULL,
    \`quantity\` INT NOT NULL DEFAULT 1,
    \`unit_price\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`line_total\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    PRIMARY KEY (\`seq_id\`),
    KEY \`idx_order_items_order\` (\`order_id\`),
    KEY \`idx_order_items_product\` (\`product_id\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`payments\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`order_id\` VARCHAR(100) DEFAULT NULL,
    \`payment_id\` VARCHAR(128) DEFAULT NULL,
    \`utr\` VARCHAR(128) DEFAULT NULL,
    \`method\` VARCHAR(64) DEFAULT 'upi',
    \`amount\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    \`status\` VARCHAR(40) NOT NULL DEFAULT 'pending',
    \`customer_email\` VARCHAR(191) DEFAULT NULL,
    \`customer_phone\` VARCHAR(40) DEFAULT NULL,
    \`raw_json\` LONGTEXT,
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_payments_seq_id\` (\`seq_id\`),
    KEY \`idx_payments_order\` (\`order_id\`),
    KEY \`idx_payments_status\` (\`status\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`webhook_logs\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`id\` VARCHAR(128) NOT NULL,
    \`source\` VARCHAR(64) NOT NULL DEFAULT 'whatsapp',
    \`event_type\` VARCHAR(120) DEFAULT NULL,
    \`status\` VARCHAR(40) NOT NULL DEFAULT 'received',
    \`payload_json\` LONGTEXT,
    \`processed_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_webhook_logs_seq_id\` (\`seq_id\`),
    KEY \`idx_webhook_logs_source\` (\`source\`),
    KEY \`idx_webhook_logs_ts\` (\`processed_at\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`app_settings\` (
    \`seq_id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`setting_key\` VARCHAR(64) NOT NULL,
    \`setting_json\` LONGTEXT NOT NULL,
    \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`setting_key\`),
    UNIQUE KEY \`uq_app_settings_seq_id\` (\`seq_id\`)
  ) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

export async function ensureMysqlTables(): Promise<void> {
  const pool = getMysqlPool();
  if (!pool) return;
  for (const ddl of MYSQL_TABLE_DDL) {
    await pool.query(ddl);
  }
  // Safe non-destructive migration for existing Hostinger MySQL `products` tables
  try {
    const [cols] = await pool.query<RowDataPacket[]>(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'cashback_redeem_per_key'`
    );
    if (!Array.isArray(cols) || cols.length === 0) {
      await pool.query(
        "ALTER TABLE `products` ADD COLUMN `cashback_redeem_per_key` DECIMAL(10,2) DEFAULT NULL"
      );
    }
  } catch (err: any) {
    if (err?.code !== "ER_DUP_FIELDNAME") {
      console.warn("[MYSQL] Could not ensure cashback_redeem_per_key column:", err?.message || err);
    }
  }
  try {
    const [modeCols] = await pool.query<RowDataPacket[]>(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'cashback_mode'`
    );
    if (!Array.isArray(modeCols) || modeCols.length === 0) {
      await pool.query(
        "ALTER TABLE `products` ADD COLUMN `cashback_mode` VARCHAR(16) NOT NULL DEFAULT 'per_key'"
      );
    }
  } catch (err: any) {
    if (err?.code !== "ER_DUP_FIELDNAME") {
      console.warn("[MYSQL] Could not ensure cashback_mode column:", err?.message || err);
    }
  }
}

export async function readUsersFromMysql(): Promise<any[]> {
  const pool = getMysqlPool();
  if (!pool) return [];
  try {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `users` ORDER BY `seq_id` ASC");
    return rows.map((u) => ({
      seqId: u.seq_id !== undefined ? Number(u.seq_id) : undefined,
      id: u.id,
      username: u.username || String(u.email || "").split("@")[0],
      name: u.name || "",
      email: u.email,
      phone: u.phone || "",
      passwordHash: u.password_hash || "",
      role: u.role || "customer",
      address: u.address || "",
      company: u.company || "",
      gstNo: u.gst_no || "",
      alternateMobile: u.alternate_mobile || "",
      city: u.city || "",
      state: u.state || "",
      pin: u.pin || "",
      cart: safeJsonParse<any[]>(u.cart_json, [])
    }));
  } catch (err) {
    console.error("[MYSQL] Failed reading users:", err);
    return [];
  }
}

const ALLOWED_SEQ_TABLES = new Set([
  "users",
  "b2b_resellers",
  "orders",
  "license_keys",
  "license_history",
  "wallet_transactions",
  "payments",
  "banners",
  "products",
  "categories",
  "webhook_logs"
]);

export async function getNextSequentialIdFromMysql(tableName: string): Promise<number> {
  if (!ALLOWED_SEQ_TABLES.has(tableName)) {
    throw new Error(`Invalid sequential ID table: ${tableName}`);
  }
  const pool = getMysqlPool();
  if (!pool) return 1;
  try {
    await pool.query(MYSQL_TABLE_DDL[MYSQL_TABLE_DDL.length - 1]);
    let maxSeq = 0;
    try {
      const [rows] = await pool.query<RowDataPacket[]>(`SELECT COALESCE(MAX(\`seq_id\`), 0) AS max_seq FROM \`${tableName}\``);
      maxSeq = Number(rows[0]?.max_seq || 0);
    } catch {
      maxSeq = 0;
    }

    const counters = (await readAppSettingFromMysql<Record<string, number>>("global_id_counters")) || {};
    const savedLast = Number(counters[tableName] || 0);
    const nextId = Math.max(maxSeq, savedLast) + 1;

    counters[tableName] = nextId;
    await saveAppSettingToMysql("global_id_counters", counters);
    return nextId;
  } catch (err) {
    console.error(`[MYSQL] Failed generating sequential ID for ${tableName}:`, err);
    return 1;
  }
}

export async function getNextSequentialOrderNumberFromMysql(): Promise<number> {
  const pool = getMysqlPool();
  if (!pool) return 1;
  try {
    await pool.query(MYSQL_TABLE_DDL[MYSQL_TABLE_DDL.length - 1]);
    const [rows] = await pool.query<RowDataPacket[]>("SELECT `id` FROM `orders`");
    const existingIds = new Set(rows.map((r) => String(r.id || "").trim()));
    let nextNum = rows.length + 1;
    while (existingIds.has(String(nextNum)) || existingIds.has(`ORD-${nextNum}`)) {
      nextNum += 1;
    }
    return nextNum;
  } catch (err) {
    console.error("[MYSQL] Failed computing next sequential order number:", err);
    return 1;
  }
}

export async function autoSeedCatalogToMysql(categories: any[], products: any[]): Promise<{
  insertedCategories: number;
  insertedProducts: number;
}> {
  const pool = getMysqlPool();
  if (!pool) return { insertedCategories: 0, insertedProducts: 0 };

  await ensureMysqlTables();

  const conn = await pool.getConnection();
  try {
    const [existingCatRows] = await conn.query<RowDataPacket[]>("SELECT `id` FROM `categories`");
    const existingCatIds = new Set(existingCatRows.map((r) => String(r.id)));
    const missingCats = categories.filter((c) => c?.id && !existingCatIds.has(String(c.id)));

    const [existingProdRows] = await conn.query<RowDataPacket[]>("SELECT `id` FROM `products`");
    const existingProdIds = new Set(existingProdRows.map((r) => String(r.id)));
    const missingProds = products.filter((p) => p?.id && !existingProdIds.has(String(p.id)));

    if (missingCats.length > 0 || missingProds.length > 0) {
      await conn.beginTransaction();
      if (missingCats.length > 0) {
        await upsertCategories(conn, missingCats);
      }
      if (missingProds.length > 0) {
        await upsertProducts(conn, missingProds);
      }
      await conn.commit();
    }

    return {
      insertedCategories: missingCats.length,
      insertedProducts: missingProds.length
    };
  } catch (err) {
    try { await conn.rollback(); } catch {}
    throw err;
  } finally {
    conn.release();
  }
}

export async function readStoreDbFromMysql(): Promise<MysqlStoreDbState> {
  const pool = getMysqlPool();
  if (!pool) throw new Error("MySQL is not configured");

  const [
    [productRows],
    [categoryRows],
    [couponRows],
    [bannerRows],
    [orderRows],
    [keyRows],
    [historyRows],
    [resellerRows],
    [txRows]
  ] = await Promise.all([
    pool.query<RowDataPacket[]>("SELECT * FROM `products`"),
    pool.query<RowDataPacket[]>("SELECT * FROM `categories`"),
    pool.query<RowDataPacket[]>("SELECT * FROM `coupons`"),
    pool.query<RowDataPacket[]>("SELECT * FROM `banners`"),
    pool.query<RowDataPacket[]>("SELECT * FROM `orders` ORDER BY `created_at` DESC"),
    pool.query<RowDataPacket[]>("SELECT * FROM `license_keys`"),
    pool.query<RowDataPacket[]>("SELECT * FROM `license_history` ORDER BY `timestamp` DESC"),
    pool.query<RowDataPacket[]>("SELECT * FROM `b2b_resellers`"),
    pool.query<RowDataPacket[]>("SELECT * FROM `wallet_transactions` ORDER BY `created_at` DESC")
  ]);

  return {
    products: productRows.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description || "",
      longDescription: r.long_description || "",
      category: r.category,
      brandCategory: r.brand_category || undefined,
      price: Number(r.price),
      originalPrice: Number(r.original_price),
      image: r.image || "",
      images: safeJsonParse<string[] | undefined>(r.images_json, undefined),
      rating: Number(r.rating),
      reviewsCount: Number(r.reviews_count),
      stock: Number(r.stock),
      specs: safeJsonParse<Record<string, string>>(r.specs_json, {}),
      features: safeJsonParse<string[]>(r.features_json, []),
      bulkTiers: safeJsonParse<any[] | undefined>(r.bulk_tiers_json, undefined),
      installerUrl: r.installer_url || undefined,
      licenseRequired: Boolean(r.license_required),
      b2bOnly: Boolean(r.b2b_only),
      featured: Boolean(r.featured),
      weight: r.weight || undefined,
      dimensions: r.dimensions || undefined,
      seoTitle: r.seo_title || undefined,
      seoDescription: r.seo_description || undefined,
      seoKeywords: r.seo_keywords || undefined,
      cashbackRedeemPerKey:
        r.cashback_redeem_per_key !== null && r.cashback_redeem_per_key !== undefined
          ? Number(r.cashback_redeem_per_key)
          : undefined,
      cashbackMode: (() => {
        const m = String(r.cashback_mode || "").toLowerCase().trim();
        return m === "flat" ? "flat" : m === "cap_100" ? "cap_100" : "per_key";
      })()
    })),
    categories: categoryRows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug || undefined,
      description: r.description || "",
      type: r.type,
      itemCount: Number(r.item_count),
      totalStock: Number(r.total_stock),
      icon: r.icon || undefined
    })),
    coupons: couponRows.map((r) => ({
      code: r.code,
      discountType: r.discount_type,
      value: Number(r.value),
      minSpend: Number(r.min_spend),
      expiryDate: r.expiry_date || "",
      startDate: r.start_date || undefined,
      endDate: r.end_date || undefined,
      usageLimit: r.usage_limit !== null ? Number(r.usage_limit) : undefined,
      usageCount: Number(r.usage_count),
      active: Boolean(r.active)
    })),
    banners: bannerRows.map((r) => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle || "",
      image: r.image || "",
      desktopImage: r.desktop_image || undefined,
      tabletImage: r.tablet_image || undefined,
      mobileImage: r.mobile_image || undefined,
      linkText: r.link_text || "",
      linkUrl: r.link_url || undefined,
      position: r.position || undefined,
      themeColor: r.theme_color || "",
      name: r.name || undefined,
      startDate: r.start_date || undefined,
      endDate: r.end_date || undefined,
      active: Boolean(r.active)
    })),
    orders: (() => {
      const walletDebitByOrder = new Map<string, number>();
      const walletRefundByOrder = new Map<string, number>();
      for (const tx of txRows) {
        const oid = String(tx.order_id || "").trim();
        if (!oid || tx.status !== "completed") continue;
        const amt = Number(tx.amount || 0);
        if (tx.type === "withdrawal") {
          walletDebitByOrder.set(oid, (walletDebitByOrder.get(oid) || 0) + amt);
        } else if (
          tx.type === "topup" &&
          String(tx.description || "").toLowerCase().includes("refund")
        ) {
          walletRefundByOrder.set(oid, (walletRefundByOrder.get(oid) || 0) + amt);
        }
      }
      const isPlaceholderKey = (k: any) => {
        const s = String(k ?? "").trim().toUpperCase();
        return !s || s.startsWith("GENUINE-FALLBACK");
      };

      // Assign strict chronological sequential Order Numbers (1, 2, 3...) across ALL orders based on actual data
      const chronoOrderNumberMap = new Map<string, number>();
      [...orderRows]
        .sort((a, b) => {
          const ta = new Date(toIsoString(a.created_at)).getTime();
          const tb = new Date(toIsoString(b.created_at)).getTime();
          if (ta !== tb) return ta - tb;
          return String(a.id || "").localeCompare(String(b.id || ""));
        })
        .forEach((row, idx) => {
          chronoOrderNumberMap.set(String(row.id), idx + 1);
        });

      return orderRows.map((r) => {
        const items = safeJsonParse<any[]>(r.items_json, []);
        const rawStatus = r.payment_status;
        const debit = walletDebitByOrder.get(r.id) || 0;
        const refunded = walletRefundByOrder.get(r.id) || 0;
        const netWalletUsed = Math.max(0, Math.round((debit - refunded) * 100) / 100);

        let effectiveStatus = rawStatus;
        let cancelReason: string | undefined;

        if (rawStatus === "paid") {
          if (!Array.isArray(items) || items.length === 0) {
            effectiveStatus = "failed";
            cancelReason = "Software product / license key was not recorded for this order. Marked as Cancel.";
          } else {
            const missingKeyItem = items.find((it: any) => {
              const cat = String(it?.product?.category || "software").toLowerCase();
              if (cat !== "software") return false;
              const qty = Math.max(1, Number(it?.quantity || 1));
              const validKeys = Array.isArray(it?.assignedKeys)
                ? it.assignedKeys.filter((k: any) => !isPlaceholderKey(k))
                : [];
              return validKeys.length < qty;
            });
            if (missingKeyItem) {
              effectiveStatus = "failed";
              cancelReason = `License key not assigned for "${missingKeyItem?.product?.name || "Software"}". Order marked as Cancel.`;
            }
          }
        } else if (rawStatus === "failed") {
          cancelReason = refunded > 0
            ? `Order cancelled. ₹${refunded.toFixed(2)} refunded to wallet.`
            : "Payment was not completed or order was cancelled.";
        }

        const seqOrderNum = chronoOrderNumberMap.get(String(r.id));
        const isRazorpayId = String(r.id || "").startsWith("order_");

        return {
          id: r.id,
          orderNumber: seqOrderNum,
          razorpayOrderId: isRazorpayId ? String(r.id) : undefined,
          customerEmail: r.customer_email,
          customerName: r.customer_name,
          customerPhone: r.customer_phone || "",
          customerGst: r.customer_gst || undefined,
          customerState: r.customer_state || undefined,
          items,
          subtotal: Number(r.subtotal),
          discount: Number(r.discount),
          walletAmountUsed: netWalletUsed > 0 ? netWalletUsed : undefined,
          total: Number(r.total),
          couponCode: r.coupon_code || undefined,
          paymentId: r.payment_id || "",
          paymentStatus: effectiveStatus,
          cancelReason,
          shippingStatus: r.shipping_status,
          trackingId: r.tracking_id || undefined,
          courierName: r.courier_name || undefined,
          shippingAddress: r.shipping_address || undefined,
          shippingCity: r.shipping_city || undefined,
          shippingPin: r.shipping_pin || undefined,
          optInWhatsApp: Boolean(r.opt_in_whatsapp),
          b2bReferralCode: r.b2b_referral_code || undefined,
          b2bCommissionEarned: Number(r.b2b_commission_earned || 0),
          createdAt: toIsoString(r.created_at)
        };
      });
    })(),
    licenseKeys: keyRows.map((r) => ({
      id: r.id,
      productId: r.product_id,
      productName: r.product_name,
      key: r.license_key,
      status: r.status,
      assignedToEmail: r.assigned_to_email || undefined,
      assignedOrderId: r.assigned_order_id || undefined,
      assignedAt: r.assigned_at ? toIsoString(r.assigned_at) : undefined
    })),
    licenseHistory: historyRows.map((r) => ({
      id: r.id,
      keyId: r.key_id,
      keyString: r.key_string,
      productId: r.product_id,
      productName: r.product_name,
      action: r.action,
      details: r.details || "",
      timestamp: toIsoString(r.timestamp)
    })),
    resellers: resellerRows.map((r) => ({
      userId: r.user_id,
      email: r.email,
      name: r.name,
      phone: r.phone || undefined,
      alternatePhone: r.alternate_phone || undefined,
      referralCode: r.referral_code,
      commissionRate: Number(r.commission_rate),
      walletBalance: Number(r.wallet_balance),
      lifetimeEarnings: Number(r.lifetime_earnings),
      status: r.status,
      businessName: r.business_name || undefined,
      gstin: r.gstin || undefined,
      pan: r.pan || undefined,
      businessAddress: r.business_address || undefined,
      pincode: r.pincode || undefined,
      city: r.city || undefined,
      state: r.state || undefined,
      verificationMethod: r.verification_method || undefined,
      autoVerifiedDetails: safeJsonParse<any>(r.auto_verified_details_json, undefined),
      joinedAt: toIsoString(r.joined_at)
    })),
    walletTransactions: txRows.map((r) => ({
      id: r.id,
      resellerId: r.reseller_id,
      type: r.type,
      amount: Number(r.amount),
      cashbackBonus: Number(r.cashback_bonus || 0),
      paymentRef: r.payment_ref || undefined,
      status: r.status,
      description: r.description || "",
      orderId: r.order_id || undefined,
      payoutDetails: safeJsonParse<any>(r.payout_details_json, undefined),
      createdAt: toIsoString(r.created_at)
    })),
    updatedAt: new Date().toISOString()
  };
}

export async function upsertCategories(conn: PoolConnection, categories: any[]) {
  for (const c of categories) {
    await conn.execute(
      `INSERT INTO \`categories\` (\`id\`, \`name\`, \`slug\`, \`description\`, \`type\`, \`item_count\`, \`total_stock\`, \`icon\`)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         \`name\`=VALUES(\`name\`), \`slug\`=VALUES(\`slug\`), \`description\`=VALUES(\`description\`),
         \`type\`=VALUES(\`type\`), \`item_count\`=VALUES(\`item_count\`),
         \`total_stock\`=VALUES(\`total_stock\`), \`icon\`=VALUES(\`icon\`)`,
      [
        c.id,
        c.name,
        c.slug || null,
        c.description || "",
        c.type === "hardware" ? "hardware" : "software",
        Number(c.itemCount || 0),
        Number(c.totalStock || 0),
        c.icon || null
      ]
    );
  }
}

export async function upsertProducts(conn: PoolConnection, products: any[]) {
  for (const p of products) {
    await conn.execute(
      `INSERT INTO \`products\` (
        \`id\`, \`name\`, \`description\`, \`long_description\`, \`category\`, \`brand_category\`,
        \`price\`, \`original_price\`, \`image\`, \`images_json\`, \`rating\`, \`reviews_count\`,
        \`stock\`, \`specs_json\`, \`features_json\`, \`bulk_tiers_json\`, \`installer_url\`,
        \`license_required\`, \`b2b_only\`, \`featured\`, \`weight\`, \`dimensions\`,
        \`seo_title\`, \`seo_description\`, \`seo_keywords\`, \`cashback_redeem_per_key\`, \`cashback_mode\`
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        \`name\`=VALUES(\`name\`), \`description\`=VALUES(\`description\`), \`long_description\`=VALUES(\`long_description\`),
        \`category\`=VALUES(\`category\`), \`brand_category\`=VALUES(\`brand_category\`),
        \`price\`=VALUES(\`price\`), \`original_price\`=VALUES(\`original_price\`),
        \`image\`=VALUES(\`image\`), \`images_json\`=VALUES(\`images_json\`),
        \`rating\`=VALUES(\`rating\`), \`reviews_count\`=VALUES(\`reviews_count\`),
        \`stock\`=VALUES(\`stock\`), \`specs_json\`=VALUES(\`specs_json\`),
        \`features_json\`=VALUES(\`features_json\`), \`bulk_tiers_json\`=VALUES(\`bulk_tiers_json\`),
        \`installer_url\`=VALUES(\`installer_url\`), \`license_required\`=VALUES(\`license_required\`),
        \`b2b_only\`=VALUES(\`b2b_only\`), \`featured\`=VALUES(\`featured\`),
        \`weight\`=VALUES(\`weight\`), \`dimensions\`=VALUES(\`dimensions\`),
        \`seo_title\`=VALUES(\`seo_title\`), \`seo_description\`=VALUES(\`seo_description\`),
        \`seo_keywords\`=VALUES(\`seo_keywords\`), \`cashback_redeem_per_key\`=VALUES(\`cashback_redeem_per_key\`),
        \`cashback_mode\`=VALUES(\`cashback_mode\`)`,
      [
        p.id,
        p.name,
        p.description || "",
        p.longDescription || "",
        p.category === "hardware" ? "hardware" : "software",
        p.brandCategory || null,
        Number(p.price || 0),
        Number(p.originalPrice || p.price || 0),
        p.image || "",
        p.images ? JSON.stringify(p.images) : null,
        Number(p.rating || 4.8),
        Number(p.reviewsCount || 0),
        Number(p.stock || 0),
        JSON.stringify(p.specs || {}),
        JSON.stringify(p.features || []),
        p.bulkTiers ? JSON.stringify(p.bulkTiers) : null,
        p.installerUrl || null,
        p.licenseRequired === false ? 0 : 1,
        p.b2bOnly ? 1 : 0,
        p.featured ? 1 : 0,
        p.weight || null,
        p.dimensions || null,
        p.seoTitle || null,
        p.seoDescription || null,
        p.seoKeywords || null,
        p.cashbackRedeemPerKey !== undefined && p.cashbackRedeemPerKey !== null && p.cashbackRedeemPerKey !== ""
          ? Math.max(0, Number(p.cashbackRedeemPerKey) || 0)
          : null,
        (() => {
          const m = String(p.cashbackMode || "").toLowerCase().trim();
          return m === "flat" ? "flat" : m === "cap_100" ? "cap_100" : "per_key";
        })()
      ]
    );
  }
}

export async function syncProductCashbackAndDiscountsInMysql(products: any[]): Promise<number> {
  const pool = getMysqlPool();
  if (!pool || !Array.isArray(products) || products.length === 0) return 0;
  await ensureMysqlTables();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let updated = 0;
    for (const p of products) {
      if (!p?.id || String(p.category || "software").toLowerCase() === "hardware") continue;
      const cbVal =
        p.cashbackRedeemPerKey !== undefined && p.cashbackRedeemPerKey !== null && p.cashbackRedeemPerKey !== ""
          ? Math.max(0, Number(p.cashbackRedeemPerKey) || 0)
          : null;
      const rawM = String(p.cashbackMode || "").toLowerCase().trim();
      const modeVal = rawM === "flat" ? "flat" : rawM === "cap_100" ? "cap_100" : "per_key";
      const [res]: any = await conn.execute(
        `UPDATE \`products\`
         SET \`cashback_redeem_per_key\` = ?,
             \`cashback_mode\` = ?,
             \`original_price\` = CASE WHEN ? > \`price\` THEN ? ELSE \`original_price\` END,
             \`bulk_tiers_json\` = CASE WHEN (\`bulk_tiers_json\` IS NULL OR \`bulk_tiers_json\` = '' OR \`bulk_tiers_json\` = '[]') AND ? IS NOT NULL THEN ? ELSE \`bulk_tiers_json\` END
         WHERE \`id\` = ?`,
        [
          cbVal,
          modeVal,
          Number(p.originalPrice || 0),
          Number(p.originalPrice || 0),
          Array.isArray(p.bulkTiers) && p.bulkTiers.length > 0 ? "yes" : null,
          Array.isArray(p.bulkTiers) && p.bulkTiers.length > 0 ? JSON.stringify(p.bulkTiers) : null,
          String(p.id)
        ]
      );
      if (res?.affectedRows > 0) updated += 1;
    }
    await conn.commit();
    return updated;
  } catch (err) {
    try { await conn.rollback(); } catch {}
    throw err;
  } finally {
    conn.release();
  }
}

export async function bulkUpdateProductsSheetInMysql(updates: Array<{
  id: string;
  name: string;
  brandCategory: string | null;
  description: string;
  price: number;
  originalPrice: number;
  cashbackRedeemPerKey: number;
  cashbackMode: "per_key" | "flat" | "cap_100";
  stock: number;
  specs: Record<string, string>;
  bulkTiers?: any[];
}>): Promise<{ updatedRows: number; missingIds: string[] }> {
  const pool = getMysqlPool();
  if (!pool || !Array.isArray(updates) || updates.length === 0) {
    return { updatedRows: 0, missingIds: [] };
  }
  await ensureMysqlTables();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let updatedRows = 0;
    const missingIds: string[] = [];
    for (const u of updates) {
      if (!u?.id) continue;
      const [res]: any = await conn.execute(
        `UPDATE \`products\`
         SET \`name\` = ?,
             \`brand_category\` = ?,
             \`description\` = ?,
             \`price\` = ?,
             \`original_price\` = ?,
             \`cashback_redeem_per_key\` = ?,
             \`cashback_mode\` = ?,
             \`stock\` = ?,
             \`specs_json\` = ?,
             \`bulk_tiers_json\` = ?
         WHERE \`id\` = ?`,
        [
          u.name,
          u.brandCategory || null,
          u.description || "",
          Number(u.price || 0),
          Number(u.originalPrice || 0),
          Math.max(0, Number(u.cashbackRedeemPerKey || 0)),
          u.cashbackMode === "flat" ? "flat" : u.cashbackMode === "cap_100" ? "cap_100" : "per_key",
          Math.max(0, Math.floor(Number(u.stock || 0))),
          JSON.stringify(u.specs || {}),
          Array.isArray(u.bulkTiers) ? JSON.stringify(u.bulkTiers) : null,
          String(u.id)
        ]
      );
      if (res?.affectedRows > 0) {
        updatedRows += 1;
      } else {
        missingIds.push(String(u.id));
      }
    }
    await conn.commit();
    return { updatedRows, missingIds };
  } catch (err) {
    try { await conn.rollback(); } catch {}
    throw err;
  } finally {
    conn.release();
  }
}

export async function upsertOrder(conn: PoolConnection, o: any) {
  await conn.execute(
    `INSERT INTO \`orders\` (
      \`id\`, \`customer_email\`, \`customer_name\`, \`customer_phone\`, \`customer_gst\`, \`customer_state\`,
      \`items_json\`, \`subtotal\`, \`discount\`, \`total\`, \`coupon_code\`, \`payment_id\`,
      \`payment_status\`, \`shipping_status\`, \`tracking_id\`, \`courier_name\`,
      \`shipping_address\`, \`shipping_city\`, \`shipping_pin\`, \`opt_in_whatsapp\`,
      \`b2b_referral_code\`, \`b2b_commission_earned\`, \`created_at\`
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      \`customer_name\`=VALUES(\`customer_name\`), \`customer_phone\`=VALUES(\`customer_phone\`),
      \`customer_gst\`=VALUES(\`customer_gst\`), \`customer_state\`=VALUES(\`customer_state\`),
      \`items_json\`=VALUES(\`items_json\`), \`subtotal\`=VALUES(\`subtotal\`),
      \`discount\`=VALUES(\`discount\`), \`total\`=VALUES(\`total\`),
      \`payment_id\`=VALUES(\`payment_id\`), \`payment_status\`=VALUES(\`payment_status\`),
      \`shipping_status\`=VALUES(\`shipping_status\`), \`tracking_id\`=VALUES(\`tracking_id\`),
      \`courier_name\`=VALUES(\`courier_name\`), \`b2b_commission_earned\`=VALUES(\`b2b_commission_earned\`)`,
    [
      o.id,
      o.customerEmail,
      o.customerName || "Customer",
      o.customerPhone || null,
      o.customerGst || null,
      o.customerState || null,
      JSON.stringify(o.items || []),
      Number(o.subtotal || 0),
      Number(o.discount || 0),
      Number(o.total || 0),
      o.couponCode || null,
      o.paymentId || null,
      ["paid", "pending", "failed"].includes(o.paymentStatus) ? o.paymentStatus : "pending",
      ["not_applicable", "pending", "processing", "shipped", "out_for_delivery", "delivered"].includes(o.shippingStatus)
        ? o.shippingStatus
        : "not_applicable",
      o.trackingId || null,
      o.courierName || null,
      o.shippingAddress || null,
      o.shippingCity || null,
      o.shippingPin || null,
      o.optInWhatsApp === false ? 0 : 1,
      o.b2bReferralCode || null,
      Number(o.b2bCommissionEarned || 0),
      toMysqlDateTime(o.createdAt)
    ]
  );

  // Sync normalized order_items rows for exact relational reporting in Hostinger phpMyAdmin
  if (Array.isArray(o.items) && o.items.length > 0) {
    await conn.execute("DELETE FROM `order_items` WHERE `order_id` = ?", [o.id]);
    for (const item of o.items) {
      const prod = item?.product || item || {};
      const qty = Math.max(1, Number(item?.quantity || 1));
      const unitPrice = Number(prod.price ?? item?.price ?? 0);
      await conn.execute(
        `INSERT INTO \`order_items\` (\`order_id\`, \`product_id\`, \`product_name\`, \`category\`, \`quantity\`, \`unit_price\`, \`line_total\`)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          o.id,
          String(prod.id || item?.productId || "unknown"),
          String(prod.name || item?.name || "Software Product"),
          String(prod.brandCategory || prod.category || "software"),
          qty,
          unitPrice,
          Math.round(unitPrice * qty * 100) / 100
        ]
      );
    }
  }
}

export async function syncPaymentsTableInMysql(records: any[]): Promise<void> {
  const pool = getMysqlPool();
  if (!pool || !Array.isArray(records) || records.length === 0) return;
  try {
    for (const p of records.slice(0, 500)) {
      const recId = String(p?.id || p?.paymentId || p?.orderId || "");
      if (!recId) continue;
      await pool.execute(
        `INSERT INTO \`payments\` (\`id\`, \`order_id\`, \`payment_id\`, \`utr\`, \`method\`, \`amount\`, \`status\`, \`customer_email\`, \`customer_phone\`, \`raw_json\`, \`created_at\`)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           \`status\`=VALUES(\`status\`), \`utr\`=VALUES(\`utr\`), \`payment_id\`=VALUES(\`payment_id\`), \`raw_json\`=VALUES(\`raw_json\`)`,
        [
          recId,
          p.orderId || null,
          p.paymentId || null,
          p.utr || p.bankRef || null,
          String(p.method || "upi"),
          Number(p.amount || 0),
          String(p.status || "pending"),
          p.customerEmail || null,
          p.customerPhone || null,
          JSON.stringify(p),
          toMysqlDateTime(p.createdAt || p.timestamp)
        ]
      );
    }
  } catch (err) {
    console.warn("[MYSQL] payments table sync warning:", err);
  }
}

export async function syncWebhookLogsTableInMysql(logs: any[]): Promise<void> {
  const pool = getMysqlPool();
  if (!pool || !Array.isArray(logs) || logs.length === 0) return;
  try {
    for (const l of logs.slice(0, 200)) {
      const logId = String(l?.id || "");
      if (!logId) continue;
      await pool.execute(
        `INSERT IGNORE INTO \`webhook_logs\` (\`id\`, \`source\`, \`event_type\`, \`status\`, \`payload_json\`, \`processed_at\`)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          logId,
          String(l.source || "whatsapp"),
          l.eventType || l.event || null,
          String(l.status || "received"),
          JSON.stringify(l.payload || l),
          toMysqlDateTime(l.processedAt || l.timestamp)
        ]
      );
    }
  } catch (err) {
    console.warn("[MYSQL] webhook_logs table sync warning:", err);
  }
}

export async function upsertOrderInMysql(order: any, assignedKeyIds?: string[]) {
  const pool = getMysqlPool();
  if (!pool) return;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await upsertOrder(conn, order);
    if (Array.isArray(assignedKeyIds) && assignedKeyIds.length > 0) {
      for (const keyId of assignedKeyIds) {
        await conn.execute(
          `UPDATE \`license_keys\`
           SET \`status\`='sold', \`assigned_order_id\`=?, \`assigned_to_email\`=?, \`assigned_at\`=NOW()
           WHERE \`id\`=?`,
          [order.id, order.customerEmail, keyId]
        );
      }
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function countAvailableLicenseKeysInMysql(
  productId: string,
  productName?: string
): Promise<number | null> {
  const pool = getMysqlPool();
  if (!pool) return null;
  const pid = String(productId || "").trim().toLowerCase();
  const pname = String(productName || "").trim().toLowerCase();
  const availExpr = "(LOWER(TRIM(COALESCE(`status`, ''))) = 'available' OR (TRIM(COALESCE(`status`, '')) = '' AND (`assigned_order_id` IS NULL OR TRIM(`assigned_order_id`) = '')))";

  if (pname) {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS cnt FROM \`license_keys\`
       WHERE (LOWER(TRIM(\`product_id\`)) = ? OR LOWER(TRIM(COALESCE(\`product_name\`, ''))) = ?)
         AND ${availExpr}`,
      [pid, pname]
    );
    return Number(rows[0]?.cnt || 0);
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM \`license_keys\`
     WHERE LOWER(TRIM(\`product_id\`)) = ?
       AND ${availExpr}`,
    [pid]
  );
  return Number(rows[0]?.cnt || 0);
}

export async function upsertLicenseKeysInMysql(keys: any[]): Promise<void> {
  const pool = getMysqlPool();
  if (!pool || !Array.isArray(keys) || keys.length === 0) return;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const k of keys) {
      await conn.execute(
        `INSERT INTO \`license_keys\` (\`id\`, \`product_id\`, \`product_name\`, \`license_key\`, \`status\`, \`assigned_to_email\`, \`assigned_order_id\`, \`assigned_at\`)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           \`product_id\`=VALUES(\`product_id\`),
           \`product_name\`=VALUES(\`product_name\`),
           \`status\`=VALUES(\`status\`),
           \`assigned_to_email\`=VALUES(\`assigned_to_email\`),
           \`assigned_order_id\`=VALUES(\`assigned_order_id\`),
           \`assigned_at\`=VALUES(\`assigned_at\`)`,
        [
          k.id,
          String(k.productId || "").trim(),
          String(k.productName || "").trim(),
          String(k.key || "").trim(),
          ["available", "assigned", "revoked", "sold"].includes(String(k.status || "").trim().toLowerCase())
            ? String(k.status).trim().toLowerCase()
            : "available",
          k.assignedToEmail || null,
          k.assignedOrderId || null,
          k.assignedAt ? toMysqlDateTime(k.assignedAt) : null
        ]
      );
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function allocateLicenseKeysInMysql(
  orderId: string,
  customerEmail: string,
  cart: any[]
): Promise<{ ok: boolean; assignedItems: any[]; assignedKeyIds: string[]; missingProduct?: string }> {
  const pool = getMysqlPool();
  if (!pool) {
    return { ok: false, assignedItems: [], assignedKeyIds: [], missingProduct: "Database unavailable" };
  }
  const safeCart = Array.isArray(cart) ? cart : [];
  if (safeCart.length === 0) {
    return { ok: false, assignedItems: [], assignedKeyIds: [], missingProduct: "Order items missing" };
  }

  const availExpr = "(LOWER(TRIM(COALESCE(`status`, ''))) = 'available' OR (TRIM(COALESCE(`status`, '')) = '' AND (`assigned_order_id` IS NULL OR TRIM(`assigned_order_id`) = '')))";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const assignedItems: any[] = [];
    const assignedKeyIds: string[] = [];

    for (const item of safeCart) {
      const product = item?.product || {};
      const qty = Math.max(1, Number(item?.quantity || 1));
      const category = String(product.category || "software").toLowerCase();
      const assignedKeys: string[] = [];

      if (category === "software") {
        const pid = String(product.id || "").trim().toLowerCase();
        const pname = String(product.name || "").trim().toLowerCase();
        const [rows] = pname
          ? await conn.query<RowDataPacket[]>(
              `SELECT \`id\`, \`license_key\` FROM \`license_keys\`
               WHERE (LOWER(TRIM(\`product_id\`)) = ? OR LOWER(TRIM(COALESCE(\`product_name\`, ''))) = ?)
                 AND ${availExpr}
               LIMIT ? FOR UPDATE`,
              [pid, pname, qty]
            )
          : await conn.query<RowDataPacket[]>(
              `SELECT \`id\`, \`license_key\` FROM \`license_keys\`
               WHERE LOWER(TRIM(\`product_id\`)) = ?
                 AND ${availExpr}
               LIMIT ? FOR UPDATE`,
              [pid, qty]
            );
        if (rows.length < qty) {
          await conn.rollback();
          return {
            ok: false,
            assignedItems: [],
            assignedKeyIds: [],
            missingProduct: product.name || product.id || "Software"
          };
        }
        for (const r of rows) {
          await conn.execute(
            "UPDATE `license_keys` SET `status`='sold', `assigned_order_id`=?, `assigned_to_email`=?, `assigned_at`=NOW() WHERE `id`=?",
            [orderId, customerEmail, r.id]
          );
          assignedKeys.push(String(r.license_key));
          assignedKeyIds.push(String(r.id));
        }
      }

      assignedItems.push({
        product,
        quantity: qty,
        assignedKeys
      });
    }

    await conn.commit();
    return { ok: true, assignedItems, assignedKeyIds };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function insertWalletTransactionInMysql(tx: any) {
  const pool = getMysqlPool();
  if (!pool) return;
  await pool.execute(
    `INSERT INTO \`wallet_transactions\` (
      \`id\`, \`reseller_id\`, \`type\`, \`amount\`, \`cashback_bonus\`, \`payment_ref\`,
      \`status\`, \`description\`, \`order_id\`, \`payout_details_json\`, \`created_at\`
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      \`status\`=VALUES(\`status\`), \`description\`=VALUES(\`description\`),
      \`cashback_bonus\`=VALUES(\`cashback_bonus\`), \`payment_ref\`=VALUES(\`payment_ref\`)`,
    [
      tx.id,
      tx.resellerId,
      tx.type,
      Number(tx.amount || 0),
      Number(tx.cashbackBonus || 0),
      tx.paymentRef || null,
      tx.status || "pending",
      tx.description || "",
      tx.orderId || null,
      tx.payoutDetails ? JSON.stringify(tx.payoutDetails) : null,
      toMysqlDateTime(tx.createdAt)
    ]
  );
}

export async function updateResellerWalletInMysql(userId: string, walletBalance: number) {
  const pool = getMysqlPool();
  if (!pool) return;
  const safeBalance = Math.max(0, Math.round(Number(walletBalance || 0) * 100) / 100);
  await pool.execute(
    "UPDATE `b2b_resellers` SET `wallet_balance` = ? WHERE `user_id` = ?",
    [safeBalance, userId]
  );
}

export async function upsertResellerInMysql(r: any) {
  const pool = getMysqlPool();
  if (!pool) return;
  await pool.execute(
    `INSERT INTO \`b2b_resellers\` (
      \`user_id\`, \`email\`, \`name\`, \`phone\`, \`alternate_phone\`, \`referral_code\`,
      \`commission_rate\`, \`wallet_balance\`, \`lifetime_earnings\`, \`status\`,
      \`business_name\`, \`gstin\`, \`pan\`, \`business_address\`, \`pincode\`, \`city\`, \`state\`,
      \`verification_method\`, \`auto_verified_details_json\`, \`joined_at\`
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      \`name\`=VALUES(\`name\`), \`phone\`=VALUES(\`phone\`), \`wallet_balance\`=VALUES(\`wallet_balance\`),
      \`lifetime_earnings\`=VALUES(\`lifetime_earnings\`), \`status\`=VALUES(\`status\`)`,
    [
      r.userId,
      r.email,
      r.name,
      r.phone || null,
      r.alternatePhone || null,
      r.referralCode,
      Number(r.commissionRate || 10),
      Math.max(0, Math.round(Number(r.walletBalance || 0) * 100) / 100),
      Number(r.lifetimeEarnings || 0),
      ["active", "pending", "suspended"].includes(r.status) ? r.status : "active",
      r.businessName || null,
      r.gstin || null,
      r.pan || null,
      r.businessAddress || null,
      r.pincode || null,
      r.city || null,
      r.state || null,
      r.verificationMethod === "gst_auto" ? "gst_auto" : "manual",
      r.autoVerifiedDetails ? JSON.stringify(r.autoVerifiedDetails) : null,
      toMysqlDateTime(r.joinedAt)
    ]
  );
}

export async function writeStoreDbToMysql(state: Partial<MysqlStoreDbState>): Promise<{ updatedAt: string }> {
  const pool = getMysqlPool();
  if (!pool) throw new Error("MySQL is not configured");
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    if (Array.isArray(state.categories)) {
      await upsertCategories(conn, state.categories);
    }
    if (Array.isArray(state.products)) {
      await upsertProducts(conn, state.products);
    }
    if (Array.isArray(state.coupons)) {
      for (const c of state.coupons) {
        await conn.execute(
          `INSERT INTO \`coupons\` (\`code\`, \`discount_type\`, \`value\`, \`min_spend\`, \`expiry_date\`, \`start_date\`, \`end_date\`, \`usage_limit\`, \`usage_count\`, \`active\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             \`discount_type\`=VALUES(\`discount_type\`), \`value\`=VALUES(\`value\`), \`min_spend\`=VALUES(\`min_spend\`),
             \`expiry_date\`=VALUES(\`expiry_date\`), \`start_date\`=VALUES(\`start_date\`), \`end_date\`=VALUES(\`end_date\`),
             \`usage_limit\`=VALUES(\`usage_limit\`), \`usage_count\`=VALUES(\`usage_count\`), \`active\`=VALUES(\`active\`)`,
          [
            c.code,
            c.discountType === "fixed" ? "fixed" : "percentage",
            Number(c.value || 0),
            Number(c.minSpend || 0),
            c.expiryDate || null,
            c.startDate || null,
            c.endDate || null,
            c.usageLimit !== undefined ? Number(c.usageLimit) : null,
            Number(c.usageCount || 0),
            c.active ? 1 : 0
          ]
        );
      }
    }
    if (Array.isArray(state.banners)) {
      for (const b of state.banners) {
        await conn.execute(
          `INSERT INTO \`banners\` (\`id\`, \`title\`, \`subtitle\`, \`image\`, \`desktop_image\`, \`tablet_image\`, \`mobile_image\`, \`link_text\`, \`link_url\`, \`position\`, \`theme_color\`, \`name\`, \`start_date\`, \`end_date\`, \`active\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             \`title\`=VALUES(\`title\`), \`subtitle\`=VALUES(\`subtitle\`), \`image\`=VALUES(\`image\`),
             \`desktop_image\`=VALUES(\`desktop_image\`), \`tablet_image\`=VALUES(\`tablet_image\`), \`mobile_image\`=VALUES(\`mobile_image\`),
             \`link_text\`=VALUES(\`link_text\`), \`link_url\`=VALUES(\`link_url\`), \`position\`=VALUES(\`position\`),
             \`theme_color\`=VALUES(\`theme_color\`), \`name\`=VALUES(\`name\`), \`start_date\`=VALUES(\`start_date\`),
             \`end_date\`=VALUES(\`end_date\`), \`active\`=VALUES(\`active\`)`,
          [
            b.id, b.title || "", b.subtitle || "", b.image || "",
            b.desktopImage || null, b.tabletImage || null, b.mobileImage || null,
            b.linkText || null, b.linkUrl || null, b.position || "Homepage Slider",
            b.themeColor || null, b.name || null, b.startDate || null, b.endDate || null,
            b.active ? 1 : 0
          ]
        );
      }
    }
    if (Array.isArray(state.orders)) {
      for (const o of state.orders) {
        await upsertOrder(conn, o);
      }
    }
    if (Array.isArray(state.licenseKeys)) {
      for (const k of state.licenseKeys) {
        await conn.execute(
          `INSERT INTO \`license_keys\` (\`id\`, \`product_id\`, \`product_name\`, \`license_key\`, \`status\`, \`assigned_to_email\`, \`assigned_order_id\`, \`assigned_at\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             \`status\`=VALUES(\`status\`), \`assigned_to_email\`=VALUES(\`assigned_to_email\`),
             \`assigned_order_id\`=VALUES(\`assigned_order_id\`), \`assigned_at\`=VALUES(\`assigned_at\`)`,
          [
            k.id, k.productId, k.productName || "", k.key,
            ["available", "assigned", "revoked", "sold"].includes(String(k.status).toLowerCase())
              ? String(k.status).toLowerCase()
              : "available",
            k.assignedToEmail || null,
            k.assignedOrderId || null,
            k.assignedAt ? toMysqlDateTime(k.assignedAt) : null
          ]
        );
      }
    }
    if (Array.isArray(state.licenseHistory)) {
      for (const h of state.licenseHistory) {
        await conn.execute(
          `INSERT IGNORE INTO \`license_history\` (\`id\`, \`key_id\`, \`key_string\`, \`product_id\`, \`product_name\`, \`action\`, \`details\`, \`timestamp\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            h.id, h.keyId, h.keyString, h.productId, h.productName || "",
            ["Created", "Assigned", "Revoked", "Reactivated", "Imported"].includes(h.action) ? h.action : "Created",
            h.details || "",
            toMysqlDateTime(h.timestamp)
          ]
        );
      }
    }
    if (Array.isArray(state.resellers)) {
      for (const r of state.resellers) {
        await conn.execute(
          `INSERT INTO \`b2b_resellers\` (
            \`user_id\`, \`email\`, \`name\`, \`phone\`, \`alternate_phone\`, \`referral_code\`,
            \`commission_rate\`, \`wallet_balance\`, \`lifetime_earnings\`, \`status\`,
            \`business_name\`, \`gstin\`, \`pan\`, \`business_address\`, \`pincode\`, \`city\`, \`state\`,
            \`verification_method\`, \`auto_verified_details_json\`, \`joined_at\`
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            \`name\`=VALUES(\`name\`), \`phone\`=VALUES(\`phone\`), \`commission_rate\`=VALUES(\`commission_rate\`),
            \`wallet_balance\`=VALUES(\`wallet_balance\`), \`lifetime_earnings\`=VALUES(\`lifetime_earnings\`),
            \`status\`=VALUES(\`status\`), \`business_name\`=VALUES(\`business_name\`), \`gstin\`=VALUES(\`gstin\`)`,
          [
            r.userId, r.email, r.name, r.phone || null, r.alternatePhone || null, r.referralCode,
            Number(r.commissionRate || 10), Number(r.walletBalance || 0), Number(r.lifetimeEarnings || 0),
            ["active", "pending", "suspended"].includes(r.status) ? r.status : "pending",
            r.businessName || null, r.gstin || null, r.pan || null, r.businessAddress || null,
            r.pincode || null, r.city || null, r.state || null,
            r.verificationMethod === "gst_auto" ? "gst_auto" : "manual",
            r.autoVerifiedDetails ? JSON.stringify(r.autoVerifiedDetails) : null,
            toMysqlDateTime(r.joinedAt)
          ]
        );
      }
    }
    if (Array.isArray(state.walletTransactions)) {
      for (const tx of state.walletTransactions) {
        await conn.execute(
          `INSERT INTO \`wallet_transactions\` (
            \`id\`, \`reseller_id\`, \`type\`, \`amount\`, \`cashback_bonus\`, \`payment_ref\`,
            \`status\`, \`description\`, \`order_id\`, \`payout_details_json\`, \`created_at\`
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            \`status\`=VALUES(\`status\`), \`description\`=VALUES(\`description\`),
            \`cashback_bonus\`=VALUES(\`cashback_bonus\`), \`payment_ref\`=VALUES(\`payment_ref\`)`,
          [
            tx.id, tx.resellerId,
            ["commission", "withdrawal", "admin_adjustment", "topup", "cashback"].includes(tx.type) ? tx.type : "admin_adjustment",
            Number(tx.amount || 0), Number(tx.cashbackBonus || 0), tx.paymentRef || null,
            ["completed", "pending", "failed"].includes(tx.status) ? tx.status : "pending",
            tx.description || "", tx.orderId || null,
            tx.payoutDetails ? JSON.stringify(tx.payoutDetails) : null,
            toMysqlDateTime(tx.createdAt)
          ]
        );
      }
    }

    await conn.commit();
    return { updatedAt: new Date().toISOString() };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function readAppSettingFromMysql<T = any>(key: string): Promise<T | null> {
  const pool = getMysqlPool();
  if (!pool) return null;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`app_settings\` (
        \`setting_key\` VARCHAR(64) NOT NULL PRIMARY KEY,
        \`setting_json\` LONGTEXT NOT NULL,
        \`updated_at\` DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT `setting_json` FROM `app_settings` WHERE `setting_key` = ? LIMIT 1",
      [key]
    );
    if (!rows.length) return null;
    return safeJsonParse<T | null>(rows[0].setting_json, null);
  } catch (err) {
    console.error(`[MYSQL] Failed reading app setting ${key}:`, err);
    return null;
  }
}

export async function saveAppSettingToMysql(key: string, value: any): Promise<boolean> {
  const pool = getMysqlPool();
  if (!pool) return false;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`app_settings\` (
        \`setting_key\` VARCHAR(64) NOT NULL PRIMARY KEY,
        \`setting_json\` LONGTEXT NOT NULL,
        \`updated_at\` DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await pool.execute(
      `INSERT INTO \`app_settings\` (\`setting_key\`, \`setting_json\`, \`updated_at\`)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE \`setting_json\` = VALUES(\`setting_json\`), \`updated_at\` = VALUES(\`updated_at\`)`,
      [key, JSON.stringify(value), toMysqlDateTime(new Date())]
    );
    return true;
  } catch (err) {
    console.error(`[MYSQL] Failed saving app setting ${key}:`, err);
    return false;
  }
}

export async function findRegisteredUserInMysql(
  type: "email" | "mobile" | "whatsapp",
  cleanedVal: string
): Promise<any | null> {
  const pool = getMysqlPool();
  if (!pool) return null;

  if (type === "email") {
    const emailLower = String(cleanedVal || "").toLowerCase().trim();
    if (!emailLower) return null;

    const [userRows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM `users` WHERE LOWER(`email`) = ? LIMIT 1",
      [emailLower]
    );
    if (userRows.length > 0) {
      const u = userRows[0];
      return {
        id: u.id,
        username: u.username || String(u.email || "").split("@")[0],
        name: u.name || "",
        email: u.email,
        phone: u.phone || "",
        role: u.role || "customer",
        address: u.address || "",
        businessName: u.company || "",
        gstNumber: u.gst_no || "",
        alternatePhone: u.alternate_mobile || "",
        city: u.city || "",
        state: u.state || "",
        pinCode: u.pin || "",
        cart: safeJsonParse<any[]>(u.cart_json, [])
      };
    }

    const [resellerRows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM `b2b_resellers` WHERE LOWER(`email`) = ? LIMIT 1",
      [emailLower]
    );
    if (resellerRows.length > 0) {
      const r = resellerRows[0];
      return {
        id: r.user_id,
        username: String(r.email || "").split("@")[0],
        name: r.name || r.business_name || "",
        email: r.email,
        phone: r.phone || "",
        role: "b2b",
        address: r.business_address || "",
        businessName: r.business_name || "",
        gstNumber: r.gstin || "",
        alternatePhone: "",
        city: r.city || "",
        state: r.state || "",
        pinCode: r.pincode || "",
        cart: []
      };
    }
    return null;
  }

  // Mobile / WhatsApp lookup by last 10 digits
  const digits = String(cleanedVal || "").replace(/\D/g, "");
  if (digits.length < 10) return null;
  const last10 = digits.slice(-10);

  const [userRows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM `users` WHERE `phone` IS NOT NULL AND `phone` <> '' AND RIGHT(REPLACE(REPLACE(REPLACE(REPLACE(`phone`, '+', ''), '-', ''), ' ', ''), '(', ''), 10) = ? LIMIT 1",
    [last10]
  );
  if (userRows.length > 0) {
    const u = userRows[0];
    return {
      id: u.id,
      username: u.username || String(u.email || "").split("@")[0],
      name: u.name || "",
      email: u.email,
      phone: u.phone || "",
      role: u.role || "customer",
      address: u.address || "",
      businessName: u.company || "",
      gstNumber: u.gst_no || "",
      alternatePhone: u.alternate_mobile || "",
      city: u.city || "",
      state: u.state || "",
      pinCode: u.pin || "",
      cart: safeJsonParse<any[]>(u.cart_json, [])
    };
  }

  const [resellerRows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM `b2b_resellers` WHERE `phone` IS NOT NULL AND `phone` <> '' AND RIGHT(REPLACE(REPLACE(REPLACE(REPLACE(`phone`, '+', ''), '-', ''), ' ', ''), '(', ''), 10) = ? LIMIT 1",
    [last10]
  );
  if (resellerRows.length > 0) {
    const r = resellerRows[0];
    return {
      id: r.user_id,
      username: String(r.email || "").split("@")[0],
      name: r.name || r.business_name || "",
      email: r.email,
      phone: r.phone || "",
      role: "b2b",
      address: r.business_address || "",
      businessName: r.business_name || "",
      gstNumber: r.gstin || "",
      alternatePhone: "",
      city: r.city || "",
      state: r.state || "",
      pinCode: r.pincode || "",
      cart: []
    };
  }

  return null;
}

export async function upsertUserInMysql(user: any): Promise<boolean> {
  const pool = getMysqlPool();
  if (!pool || !user?.id || !user?.email) return false;
  try {
    await pool.execute(
      `INSERT INTO \`users\` (
        \`id\`, \`username\`, \`name\`, \`email\`, \`phone\`, \`password_hash\`,
        \`role\`, \`address\`, \`company\`, \`gst_no\`, \`alternate_mobile\`,
        \`city\`, \`state\`, \`pin\`, \`cart_json\`
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        \`name\` = VALUES(\`name\`),
        \`phone\` = VALUES(\`phone\`),
        \`role\` = VALUES(\`role\`),
        \`address\` = VALUES(\`address\`),
        \`company\` = VALUES(\`company\`),
        \`gst_no\` = VALUES(\`gst_no\`),
        \`alternate_mobile\` = VALUES(\`alternate_mobile\`),
        \`city\` = VALUES(\`city\`),
        \`state\` = VALUES(\`state\`),
        \`pin\` = VALUES(\`pin\`)`,
      [
        user.id,
        user.username || null,
        user.name || "",
        String(user.email).toLowerCase().trim(),
        user.phone || null,
        user.passwordHash || "",
        ["customer", "b2b", "admin"].includes(user.role) ? user.role : "customer",
        user.address || null,
        user.businessName || user.company || null,
        user.gstNumber || user.gstNo || null,
        user.alternatePhone || null,
        user.city || null,
        user.state || null,
        user.pinCode || user.pin || null,
        JSON.stringify(Array.isArray(user.cart) ? user.cart : [])
      ]
    );
    return true;
  } catch (err) {
    console.error("[MYSQL] Failed to upsert registered user:", err);
    return false;
  }
}

