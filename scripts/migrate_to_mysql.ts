/**
 * One-Click Migration Script: Seed 15 Categories + 116 Software Products
 * + existing local store_db.json / users_db.json into Hostinger MySQL.
 *
 * Usage:
 *   1. Ensure `.env` has MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE
 *   2. Import `public/downloads/hostinger_mysql_schema.sql` in Hostinger phpMyAdmin
 *   3. Run:  npx tsx scripts/migrate_to_mysql.ts
 */

import fs from "fs";
import path from "path";
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from "../src/data/pcdealsCatalog";
import {
  isMysqlConfigured,
  getMysqlPool,
  writeStoreDbToMysql
} from "../server/mysql";

// Lightweight .env loader (no extra dependency needed)
function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadDotEnv();

  if (!isMysqlConfigured()) {
    console.error(
      "ERROR: Hostinger MySQL env vars missing. Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE in .env first."
    );
    process.exit(1);
  }

  const pool = getMysqlPool()!;

  // 1. Load optional existing store_db.json
  const storeDbPath = path.join(process.cwd(), "store_db.json");
  let localStore: any = {};
  if (fs.existsSync(storeDbPath)) {
    try {
      localStore = JSON.parse(fs.readFileSync(storeDbPath, "utf-8"));
      console.log("Found existing store_db.json — merging orders, keys, resellers & wallet logs.");
    } catch (err) {
      console.warn("Could not parse store_db.json:", err);
    }
  }

  const categories =
    Array.isArray(localStore.categories) && localStore.categories.length > 0
      ? localStore.categories
      : CATALOG_CATEGORIES;

  const products =
    Array.isArray(localStore.products) && localStore.products.length > 0
      ? localStore.products
      : CATALOG_PRODUCTS;

  console.log(`Migrating ${categories.length} categories & ${products.length} products into Hostinger MySQL...`);
  await writeStoreDbToMysql({
    categories,
    products,
    coupons: Array.isArray(localStore.coupons) ? localStore.coupons : [],
    banners: Array.isArray(localStore.banners) ? localStore.banners : [],
    orders: Array.isArray(localStore.orders) ? localStore.orders : [],
    licenseKeys: Array.isArray(localStore.licenseKeys) ? localStore.licenseKeys : [],
    licenseHistory: Array.isArray(localStore.licenseHistory) ? localStore.licenseHistory : [],
    resellers: Array.isArray(localStore.resellers) ? localStore.resellers : [],
    walletTransactions: Array.isArray(localStore.walletTransactions) ? localStore.walletTransactions : []
  });

  // 2. Migrate existing users_db.json (if present)
  let usersCount = 0;
  const usersDbPath = path.join(process.cwd(), "users_db.json");
  if (fs.existsSync(usersDbPath)) {
    try {
      const users = JSON.parse(fs.readFileSync(usersDbPath, "utf-8"));
      if (Array.isArray(users)) {
        for (const u of users) {
          if (!u?.email) continue;
          await pool.execute(
            `INSERT INTO \`users\` (
              \`id\`, \`username\`, \`name\`, \`email\`, \`phone\`, \`password_hash\`,
              \`role\`, \`address\`, \`company\`, \`gst_no\`, \`alternate_mobile\`,
              \`city\`, \`state\`, \`pin\`, \`cart_json\`
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
              \`name\`=VALUES(\`name\`), \`phone\`=VALUES(\`phone\`), \`company\`=VALUES(\`company\`),
              \`gst_no\`=VALUES(\`gst_no\`), \`address\`=VALUES(\`address\`)`,
            [
              u.id || `user-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
              u.username || null,
              u.name || "Customer",
              String(u.email).toLowerCase().trim(),
              u.phone || null,
              u.password || u.passwordHash || "",
              ["customer", "b2b", "admin"].includes(u.role) ? u.role : "customer",
              u.address || null,
              u.company || null,
              u.gstNo || null,
              u.alternateMobile || null,
              u.city || null,
              u.state || null,
              u.pin || null,
              u.cart ? JSON.stringify(u.cart) : null
            ]
          );
          usersCount++;
        }
      }
    } catch (err) {
      console.warn("Could not migrate users_db.json:", err);
    }
  }

  console.log("Migration completed successfully!");
  console.log({
    categories: categories.length,
    products: products.length,
    users: usersCount,
    orders: (localStore.orders || []).length,
    licenseKeys: (localStore.licenseKeys || []).length,
    resellers: (localStore.resellers || []).length,
    walletTransactions: (localStore.walletTransactions || []).length
  });

  await pool.end();
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
