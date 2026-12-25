-- ============================================================================
-- Veera Computers (veerait.com) - FRESH CLEAN HOSTINGER MYSQL RESET SQL
-- Compatible with MySQL 5.7 / 8.0 and MariaDB 10.3+ (Hostinger phpMyAdmin)
--
-- What this SQL does:
--   1. Creates all 15 required tables if they do not exist (utf8mb4_unicode_ci).
--   2. Clears ALL old store data (orders, license keys, history, B2B resellers,
--      wallet transactions, payments, coupons, banners, logs, products, etc.).
--   3. KEEPS ONLY your Admin user account (`role = 'admin'`) inside `users`
--      and deletes any old customer/test accounts.
--   4. Contains ZERO old Supabase records and ZERO passwords/hashes.
--
-- Note: Admin login authentication is also stored safely on the Node.js server
-- inside `users_db.json` (your `softkeylice@gmail.com` admin login stays intact).
-- After importing, if you also want the 15 categories & 116 software products,
-- restart your Node.js app (auto-seed runs automatically) OR import
-- `hostinger_mysql_seed_software.sql`.
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+05:30';
SET FOREIGN_KEY_CHECKS = 0;

-- 1. USERS (Customers, B2B Dealers & Admins)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(100) NOT NULL,
  `username` VARCHAR(100) DEFAULT NULL,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'b2b', 'admin') NOT NULL DEFAULT 'customer',
  `address` TEXT DEFAULT NULL,
  `company` VARCHAR(191) DEFAULT NULL,
  `gst_no` VARCHAR(30) DEFAULT NULL,
  `alternate_mobile` VARCHAR(30) DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `state` VARCHAR(100) DEFAULT NULL,
  `pin` VARCHAR(20) DEFAULT NULL,
  `cart_json` LONGTEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`),
  KEY `idx_users_phone` (`phone`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(120) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(150) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `type` ENUM('software', 'hardware') NOT NULL DEFAULT 'software',
  `item_count` INT NOT NULL DEFAULT 0,
  `total_stock` INT NOT NULL DEFAULT 0,
  `icon` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(150) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `long_description` LONGTEXT DEFAULT NULL,
  `category` ENUM('software', 'hardware') NOT NULL DEFAULT 'software',
  `brand_category` VARCHAR(120) DEFAULT NULL,
  `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `original_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `image` TEXT DEFAULT NULL,
  `images_json` LONGTEXT DEFAULT NULL,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 4.80,
  `reviews_count` INT NOT NULL DEFAULT 0,
  `stock` INT NOT NULL DEFAULT 0,
  `specs_json` LONGTEXT DEFAULT NULL,
  `features_json` LONGTEXT DEFAULT NULL,
  `bulk_tiers_json` LONGTEXT DEFAULT NULL,
  `installer_url` TEXT DEFAULT NULL,
  `license_required` TINYINT(1) NOT NULL DEFAULT 1,
  `b2b_only` TINYINT(1) NOT NULL DEFAULT 0,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `weight` VARCHAR(60) DEFAULT NULL,
  `dimensions` VARCHAR(100) DEFAULT NULL,
  `seo_title` VARCHAR(255) DEFAULT NULL,
  `seo_description` TEXT DEFAULT NULL,
  `seo_keywords` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_products_category` (`category`),
  KEY `idx_products_brand` (`brand_category`),
  KEY `idx_products_featured` (`featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. COUPONS
CREATE TABLE IF NOT EXISTS `coupons` (
  `code` VARCHAR(80) NOT NULL,
  `discount_type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
  `value` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `min_spend` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `expiry_date` VARCHAR(40) DEFAULT NULL,
  `start_date` VARCHAR(40) DEFAULT NULL,
  `end_date` VARCHAR(40) DEFAULT NULL,
  `usage_limit` INT DEFAULT NULL,
  `usage_count` INT NOT NULL DEFAULT 0,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`code`),
  KEY `idx_coupons_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. BANNERS
CREATE TABLE IF NOT EXISTS `banners` (
  `id` VARCHAR(120) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` TEXT DEFAULT NULL,
  `image` TEXT DEFAULT NULL,
  `desktop_image` TEXT DEFAULT NULL,
  `tablet_image` TEXT DEFAULT NULL,
  `mobile_image` TEXT DEFAULT NULL,
  `link_text` VARCHAR(120) DEFAULT NULL,
  `link_url` TEXT DEFAULT NULL,
  `position` VARCHAR(60) DEFAULT 'Homepage Slider',
  `theme_color` VARCHAR(60) DEFAULT NULL,
  `name` VARCHAR(150) DEFAULT NULL,
  `start_date` VARCHAR(40) DEFAULT NULL,
  `end_date` VARCHAR(40) DEFAULT NULL,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_banners_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. ORDERS
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(100) NOT NULL,
  `customer_email` VARCHAR(191) NOT NULL,
  `customer_name` VARCHAR(150) NOT NULL,
  `customer_phone` VARCHAR(30) DEFAULT NULL,
  `customer_gst` VARCHAR(30) DEFAULT NULL,
  `customer_state` VARCHAR(100) DEFAULT NULL,
  `items_json` LONGTEXT NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `discount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `coupon_code` VARCHAR(80) DEFAULT NULL,
  `payment_id` VARCHAR(150) DEFAULT NULL,
  `payment_status` ENUM('paid', 'pending', 'failed') NOT NULL DEFAULT 'pending',
  `shipping_status` ENUM('not_applicable', 'pending', 'processing', 'shipped', 'out_for_delivery', 'delivered') NOT NULL DEFAULT 'not_applicable',
  `tracking_id` VARCHAR(120) DEFAULT NULL,
  `courier_name` VARCHAR(120) DEFAULT NULL,
  `shipping_address` TEXT DEFAULT NULL,
  `shipping_city` VARCHAR(100) DEFAULT NULL,
  `shipping_pin` VARCHAR(20) DEFAULT NULL,
  `opt_in_whatsapp` TINYINT(1) NOT NULL DEFAULT 1,
  `b2b_referral_code` VARCHAR(80) DEFAULT NULL,
  `b2b_commission_earned` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_orders_email` (`customer_email`),
  KEY `idx_orders_payment_status` (`payment_status`),
  KEY `idx_orders_b2b_ref` (`b2b_referral_code`),
  KEY `idx_orders_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. LICENSE KEYS
CREATE TABLE IF NOT EXISTS `license_keys` (
  `id` VARCHAR(120) NOT NULL,
  `product_id` VARCHAR(150) NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `license_key` VARCHAR(191) NOT NULL,
  `status` ENUM('available', 'assigned', 'revoked', 'sold') NOT NULL DEFAULT 'available',
  `assigned_to_email` VARCHAR(191) DEFAULT NULL,
  `assigned_order_id` VARCHAR(100) DEFAULT NULL,
  `assigned_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_license_key` (`license_key`),
  KEY `idx_license_product_status` (`product_id`, `status`),
  KEY `idx_license_order` (`assigned_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. LICENSE HISTORY
CREATE TABLE IF NOT EXISTS `license_history` (
  `id` VARCHAR(120) NOT NULL,
  `key_id` VARCHAR(120) NOT NULL,
  `key_string` VARCHAR(191) NOT NULL,
  `product_id` VARCHAR(150) NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `action` ENUM('Created', 'Assigned', 'Revoked', 'Reactivated', 'Imported') NOT NULL,
  `details` TEXT DEFAULT NULL,
  `timestamp` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lh_key_id` (`key_id`),
  KEY `idx_lh_product` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. B2B RESELLERS
CREATE TABLE IF NOT EXISTS `b2b_resellers` (
  `user_id` VARCHAR(120) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `alternate_phone` VARCHAR(30) DEFAULT NULL,
  `referral_code` VARCHAR(80) NOT NULL,
  `commission_rate` DECIMAL(5,2) NOT NULL DEFAULT 10.00,
  `wallet_balance` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `lifetime_earnings` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `status` ENUM('active', 'pending', 'suspended') NOT NULL DEFAULT 'pending',
  `business_name` VARCHAR(191) DEFAULT NULL,
  `gstin` VARCHAR(30) DEFAULT NULL,
  `pan` VARCHAR(20) DEFAULT NULL,
  `business_address` TEXT DEFAULT NULL,
  `pincode` VARCHAR(20) DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `state` VARCHAR(100) DEFAULT NULL,
  `verification_method` ENUM('manual', 'gst_auto') NOT NULL DEFAULT 'manual',
  `auto_verified_details_json` LONGTEXT DEFAULT NULL,
  `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uniq_resellers_email` (`email`),
  UNIQUE KEY `uniq_resellers_ref` (`referral_code`),
  KEY `idx_resellers_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. WALLET TRANSACTIONS
CREATE TABLE IF NOT EXISTS `wallet_transactions` (
  `id` VARCHAR(120) NOT NULL,
  `reseller_id` VARCHAR(191) NOT NULL,
  `type` ENUM('commission', 'withdrawal', 'admin_adjustment', 'topup', 'cashback') NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `cashback_bonus` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `payment_ref` VARCHAR(120) DEFAULT NULL,
  `status` ENUM('completed', 'pending', 'failed') NOT NULL DEFAULT 'pending',
  `description` TEXT DEFAULT NULL,
  `order_id` VARCHAR(100) DEFAULT NULL,
  `payout_details_json` LONGTEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wt_reseller` (`reseller_id`),
  KEY `idx_wt_type_status` (`type`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. PAYMENTS
CREATE TABLE IF NOT EXISTS `payments` (
  `order_id` VARCHAR(120) NOT NULL,
  `payment_id` VARCHAR(150) DEFAULT NULL,
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
  `status` ENUM('created', 'paid', 'failed') NOT NULL DEFAULT 'created',
  `signature_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `attempts` INT NOT NULL DEFAULT 1,
  `error_message` TEXT DEFAULT NULL,
  `customer_email` VARCHAR(191) NOT NULL,
  `customer_name` VARCHAR(150) DEFAULT NULL,
  `customer_phone` VARCHAR(30) DEFAULT NULL,
  `cart_json` LONGTEXT DEFAULT NULL,
  `shipping_address` TEXT DEFAULT NULL,
  `shipping_city` VARCHAR(100) DEFAULT NULL,
  `shipping_pin` VARCHAR(20) DEFAULT NULL,
  `coupon_code` VARCHAR(80) DEFAULT NULL,
  `discount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `b2b_referral_code` VARCHAR(80) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  KEY `idx_payments_status` (`status`),
  KEY `idx_payments_email` (`customer_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. STORE SETTINGS
CREATE TABLE IF NOT EXISTS `store_settings` (
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value_json` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. WEBHOOK LOGS
CREATE TABLE IF NOT EXISTS `webhook_logs` (
  `id` VARCHAR(120) NOT NULL,
  `source` VARCHAR(60) NOT NULL,
  `event_type` VARCHAR(120) DEFAULT NULL,
  `order_id` VARCHAR(120) DEFAULT NULL,
  `status` VARCHAR(40) DEFAULT NULL,
  `payload_json` LONGTEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wl_source` (`source`),
  KEY `idx_wl_order_id` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. WHATSAPP LOGS
CREATE TABLE IF NOT EXISTS `whatsapp_logs` (
  `id` VARCHAR(120) NOT NULL,
  `recipient_phone` VARCHAR(30) NOT NULL,
  `event_type` VARCHAR(80) NOT NULL,
  `template_name` VARCHAR(120) DEFAULT NULL,
  `status` VARCHAR(40) NOT NULL,
  `order_id` VARCHAR(100) DEFAULT NULL,
  `response_json` LONGTEXT DEFAULT NULL,
  `error_message` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wa_order` (`order_id`),
  KEY `idx_wa_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. SERVER BACKUPS
CREATE TABLE IF NOT EXISTS `server_backups` (
  `id` VARCHAR(120) NOT NULL,
  `file_name` VARCHAR(191) NOT NULL,
  `size_bytes` BIGINT NOT NULL DEFAULT 0,
  `counts_json` LONGTEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- WIPE ALL OLD DATA (FRESH EMPTY DATABASE)
-- Keeps ONLY existing admin login row(s) in `users`.
-- ============================================================================
TRUNCATE TABLE `license_history`;
TRUNCATE TABLE `license_keys`;
TRUNCATE TABLE `orders`;
TRUNCATE TABLE `wallet_transactions`;
TRUNCATE TABLE `b2b_resellers`;
TRUNCATE TABLE `payments`;
TRUNCATE TABLE `coupons`;
TRUNCATE TABLE `banners`;
TRUNCATE TABLE `webhook_logs`;
TRUNCATE TABLE `whatsapp_logs`;
TRUNCATE TABLE `server_backups`;
TRUNCATE TABLE `store_settings`;
TRUNCATE TABLE `products`;
TRUNCATE TABLE `categories`;

-- Remove all non-admin customer/test accounts, keep admin account(s) intact
DELETE FROM `users` WHERE `role` <> 'admin';

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- VERIFY FRESH STATE (Run after import if you want to check counts)
-- All data tables should show 0 rows; `users` keeps only admin account(s).
-- ============================================================================
SELECT 'users_admin_only' AS table_name, COUNT(*) AS row_count FROM `users`
UNION ALL SELECT 'license_keys', COUNT(*) FROM `license_keys`
UNION ALL SELECT 'license_history', COUNT(*) FROM `license_history`
UNION ALL SELECT 'orders', COUNT(*) FROM `orders`
UNION ALL SELECT 'b2b_resellers', COUNT(*) FROM `b2b_resellers`
UNION ALL SELECT 'wallet_transactions', COUNT(*) FROM `wallet_transactions`
UNION ALL SELECT 'payments', COUNT(*) FROM `payments`
UNION ALL SELECT 'products', COUNT(*) FROM `products`
UNION ALL SELECT 'categories', COUNT(*) FROM `categories`
UNION ALL SELECT 'coupons', COUNT(*) FROM `coupons`
UNION ALL SELECT 'banners', COUNT(*) FROM `banners`;
