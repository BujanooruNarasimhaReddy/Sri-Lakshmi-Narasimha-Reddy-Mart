-- ==============================================================================
-- SRI LAKSHMI NARASIMHA MART - COMPLETE MYSQL DATABASE DUMP & SCHEMA
-- Production Supermarket Management & Grocery E-Commerce System
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `sri_lakshmi_narasimha_mart` 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `sri_lakshmi_narasimha_mart`;

-- 1. Roles Table
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `role_name` VARCHAR(50) NOT NULL UNIQUE,
  `description` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO `roles` (`id`, `role_name`, `description`) VALUES
(1, 'Super Admin', 'Full system access & administrative controls'),
(2, 'Store Owner', 'Owner level financial & operational oversight'),
(3, 'Store Manager', 'Store floor management and staff supervision'),
(4, 'Billing Staff', 'POS billing and checkout operations'),
(5, 'Cashier', 'Cash drawer handling and payment processing'),
(6, 'Inventory Manager', 'Stock audit, inward and warehouse management'),
(7, 'Purchase Manager', 'Supplier procurement and vendor orders'),
(8, 'Accountant', 'Financial reporting, expenses and balance sheets'),
(9, 'Delivery Staff', 'Express home delivery fulfillment'),
(10, 'Customer Support', 'Customer tickets, calls and dispute handling'),
(11, 'Customer', 'Online shopper and loyalty member');

-- 2. Permissions Table
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `module` VARCHAR(50) NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NULL
) ENGINE=InnoDB;

-- 3. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(60) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'Customer',
  `full_name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) NULL,
  `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Branches Table
CREATE TABLE IF NOT EXISTS `branches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `branch_code` VARCHAR(30) NOT NULL UNIQUE,
  `name` VARCHAR(100) NOT NULL,
  `address` TEXT NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `manager_name` VARCHAR(100) NOT NULL,
  `status` ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Warehouses Table
CREATE TABLE IF NOT EXISTS `warehouses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `warehouse_code` VARCHAR(30) NOT NULL UNIQUE,
  `branch_id` INT NULL,
  `name` VARCHAR(100) NOT NULL,
  `location` TEXT NOT NULL,
  `capacity_sqft` INT DEFAULT 5000,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Customers Table
CREATE TABLE IF NOT EXISTS `customers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) NOT NULL UNIQUE,
  `email` VARCHAR(100) NULL,
  `address` TEXT NULL,
  `city` VARCHAR(60) DEFAULT 'Hyderabad',
  `pincode` VARCHAR(10) DEFAULT '500001',
  `loyalty_points` INT DEFAULT 100,
  `wallet_balance` DECIMAL(10, 2) DEFAULT 0.00,
  `membership_tier` ENUM('Standard', 'Silver', 'Gold', 'Platinum') DEFAULT 'Standard',
  `credit_balance` DECIMAL(10, 2) DEFAULT 0.00,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. Employees Table
CREATE TABLE IF NOT EXISTS `employees` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `employee_code` VARCHAR(30) NOT NULL UNIQUE,
  `full_name` VARCHAR(100) NOT NULL,
  `designation` VARCHAR(50) NOT NULL,
  `department` VARCHAR(60) DEFAULT 'Retail Operations',
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(100) NULL,
  `salary` DECIMAL(10, 2) DEFAULT 25000.00,
  `bank_account` VARCHAR(40) DEFAULT '••••••••4829',
  `bank_ifsc` VARCHAR(20) DEFAULT 'SBIN0001234',
  `shift_timing` VARCHAR(80) DEFAULT 'Morning (07:00 AM - 03:30 PM)',
  `status` ENUM('active', 'on_leave', 'resigned', 'terminated') DEFAULT 'active',
  `joining_date` DATE NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 8. Categories Table
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL UNIQUE,
  `slug` VARCHAR(80) NOT NULL UNIQUE,
  `description` TEXT NULL,
  `icon` VARCHAR(40) DEFAULT 'ShoppingBag',
  `image` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 9. Brands Table
CREATE TABLE IF NOT EXISTS `brands` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL UNIQUE,
  `logo` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 10. Suppliers Table
CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `contact_person` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `email` VARCHAR(100) NULL,
  `gstin` VARCHAR(20) NOT NULL,
  `address` TEXT NOT NULL,
  `city` VARCHAR(60) DEFAULT 'Hyderabad',
  `state` VARCHAR(60) DEFAULT 'Telangana',
  `payment_terms` VARCHAR(50) DEFAULT 'Net 30',
  `balance_due` DECIMAL(10, 2) DEFAULT 0.00,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 11. Products Table
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `sku` VARCHAR(50) NOT NULL UNIQUE,
  `barcode` VARCHAR(50) NOT NULL UNIQUE,
  `brand_id` INT NULL,
  `category_id` INT NOT NULL,
  `description` TEXT NULL,
  `mrp` DECIMAL(10, 2) NOT NULL,
  `purchase_price` DECIMAL(10, 2) NOT NULL,
  `selling_price` DECIMAL(10, 2) NOT NULL,
  `discount_percent` FLOAT DEFAULT 0,
  `gst_rate` FLOAT DEFAULT 5,
  `stock` FLOAT DEFAULT 50,
  `unit` VARCHAR(30) DEFAULT '1 kg',
  `expiry_date` DATE NULL,
  `mfg_date` DATE NULL,
  `batch_number` VARCHAR(50) DEFAULT 'BATCH-2026-A1',
  `supplier_id` INT NULL,
  `status` ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
  `is_featured` BOOLEAN DEFAULT FALSE,
  `is_deal` BOOLEAN DEFAULT FALSE,
  `image` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 12. Product Variants Table
CREATE TABLE IF NOT EXISTS `product_variants` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `variant_name` VARCHAR(50) NOT NULL,
  `sku` VARCHAR(60) NOT NULL UNIQUE,
  `barcode` VARCHAR(60) NOT NULL UNIQUE,
  `mrp` DECIMAL(10, 2) NOT NULL,
  `selling_price` DECIMAL(10, 2) NOT NULL,
  `stock` INT DEFAULT 25,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 13. Purchases Table
CREATE TABLE IF NOT EXISTS `purchases` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `po_number` VARCHAR(50) NOT NULL UNIQUE,
  `supplier_id` INT NOT NULL,
  `purchase_date` DATE NOT NULL,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `gst_amount` DECIMAL(10, 2) DEFAULT 0.00,
  `status` ENUM('DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED') DEFAULT 'RECEIVED',
  `payment_status` ENUM('PAID', 'PARTIAL', 'PENDING') DEFAULT 'PAID',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`)
) ENGINE=InnoDB;

-- 14. Purchase Items Table
CREATE TABLE IF NOT EXISTS `purchase_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `purchase_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` FLOAT NOT NULL,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `gst_rate` FLOAT DEFAULT 5,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (`purchase_id`) REFERENCES `purchases`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
) ENGINE=InnoDB;

-- 15. Inventory Table
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `warehouse_id` INT DEFAULT 1,
  `batch_number` VARCHAR(50) NOT NULL,
  `quantity` FLOAT DEFAULT 0,
  `expiry_date` DATE NULL,
  `alert_threshold` INT DEFAULT 10,
  `status` ENUM('NORMAL', 'LOW_STOCK', 'OUT_OF_STOCK', 'EXPIRED') DEFAULT 'NORMAL',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 16. Stock Movements Table
CREATE TABLE IF NOT EXISTS `stock_movements` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `movement_type` ENUM('IN', 'OUT', 'ADJUSTMENT', 'TRANSFER', 'DAMAGE', 'RETURN') NOT NULL,
  `quantity` FLOAT NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `reference_id` VARCHAR(50) NULL,
  `created_by` VARCHAR(60) DEFAULT 'System',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
) ENGINE=InnoDB;

-- 17. Orders Table
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(50) NOT NULL UNIQUE,
  `customer_id` INT NULL,
  `order_type` ENUM('ONLINE', 'POS') DEFAULT 'ONLINE',
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(10, 2) DEFAULT 0.00,
  `gst` DECIMAL(10, 2) DEFAULT 0.00,
  `delivery_fee` DECIMAL(10, 2) DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `payment_mode` ENUM('CASH', 'UPI', 'CARD', 'SPLIT', 'WALLET') DEFAULT 'UPI',
  `payment_status` ENUM('PAID', 'PENDING', 'FAILED', 'REFUNDED') DEFAULT 'PAID',
  `order_status` ENUM(
    'NEW',
    'CONFIRMED',
    'PROCESSING',
    'PACKING',
    'READY_FOR_DISPATCH',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'RETURNED'
  ) DEFAULT 'CONFIRMED',
  `delivery_executive_id` INT NULL,
  `delivery_address` TEXT NULL,
  `delivery_slot` VARCHAR(60) DEFAULT 'Morning 7 AM - 10 AM',
  `tracking_code` VARCHAR(50) NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 18. Order Items Table
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `variant_id` INT NULL,
  `product_name` VARCHAR(150) NOT NULL,
  `quantity` FLOAT NOT NULL,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `total_price` DECIMAL(10, 2) NOT NULL,
  `gst_rate` FLOAT DEFAULT 5,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
) ENGINE=InnoDB;

-- 19. Invoices Table
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_number` VARCHAR(50) NOT NULL UNIQUE,
  `order_id` INT NULL,
  `customer_name` VARCHAR(100) DEFAULT 'Walk-in Customer',
  `customer_phone` VARCHAR(20) DEFAULT '9988776655',
  `cashier_id` INT NULL,
  `cashier_name` VARCHAR(100) DEFAULT 'K. Rajesh (POS 01)',
  `payment_mode` VARCHAR(30) DEFAULT 'UPI',
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(10, 2) DEFAULT 0.00,
  `tax_amount` DECIMAL(10, 2) DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `cash_tendered` DECIMAL(10, 2) DEFAULT 0.00,
  `change_due` DECIMAL(10, 2) DEFAULT 0.00,
  `status` ENUM('ACTIVE', 'CANCELLED', 'REFUNDED') DEFAULT 'ACTIVE',
  `printed_count` INT DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 20. Payments Table
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reference_type` ENUM('ORDER', 'PURCHASE', 'EXPENSE') NOT NULL,
  `reference_id` VARCHAR(50) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `payment_mode` ENUM('CASH', 'UPI', 'CARD', 'SPLIT', 'WALLET') DEFAULT 'UPI',
  `transaction_id` VARCHAR(100) NULL,
  `status` ENUM('SUCCESS', 'PENDING', 'FAILED', 'REFUNDED') DEFAULT 'SUCCESS',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 21. Refunds Table
CREATE TABLE IF NOT EXISTS `refunds` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_number` VARCHAR(50) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `processed_by` VARCHAR(60) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 22. Deliveries Table
CREATE TABLE IF NOT EXISTS `deliveries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL UNIQUE,
  `executive_id` INT NULL,
  `assigned_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `delivered_at` TIMESTAMP NULL,
  `status` ENUM('ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'FAILED') DEFAULT 'ASSIGNED',
  `otp_code` VARCHAR(10) DEFAULT '4829',
  `proof_url` VARCHAR(255) NULL,
  `delivery_notes` TEXT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 23. Attendance Table
CREATE TABLE IF NOT EXISTS `attendance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` INT NOT NULL,
  `date` DATE NOT NULL,
  `status` ENUM('PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE') DEFAULT 'PRESENT',
  `check_in` TIME DEFAULT '07:05:00',
  `check_out` TIME DEFAULT '15:35:00',
  `notes` VARCHAR(255) NULL,
  FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 24. Expenses Table
CREATE TABLE IF NOT EXISTS `expenses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category` ENUM('RENT', 'ELECTRICITY', 'SALARY', 'MAINTENANCE', 'TRANSPORT', 'MISC') NOT NULL,
  `title` VARCHAR(120) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `payment_mode` ENUM('CASH', 'UPI', 'BANK_TRANSFER') DEFAULT 'BANK_TRANSFER',
  `date` DATE NOT NULL,
  `approved_by` VARCHAR(60) DEFAULT 'Store Owner',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 25. Coupons Table
CREATE TABLE IF NOT EXISTS `coupons` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(30) NOT NULL UNIQUE,
  `discount_type` ENUM('PERCENT', 'FLAT') DEFAULT 'PERCENT',
  `discount_value` DECIMAL(10, 2) NOT NULL,
  `min_order_value` DECIMAL(10, 2) DEFAULT 499.00,
  `max_discount` DECIMAL(10, 2) DEFAULT 250.00,
  `valid_until` DATE DEFAULT '2026-12-31',
  `usage_limit` INT DEFAULT 1000,
  `usage_count` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 26. Loyalty Points History
CREATE TABLE IF NOT EXISTS `loyalty_points` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `customer_id` INT NOT NULL,
  `points` INT NOT NULL,
  `type` ENUM('EARNED', 'REDEEMED', 'BONUS') NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`)
) ENGINE=InnoDB;

-- 27. Salaries Table
CREATE TABLE IF NOT EXISTS `salaries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` INT NOT NULL,
  `month` VARCHAR(20) NOT NULL,
  `basic_salary` DECIMAL(10, 2) NOT NULL,
  `allowances` DECIMAL(10, 2) DEFAULT 0.00,
  `deductions` DECIMAL(10, 2) DEFAULT 0.00,
  `net_salary` DECIMAL(10, 2) NOT NULL,
  `payment_status` ENUM('PAID', 'PENDING') DEFAULT 'PAID',
  `disbursed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`)
) ENGINE=InnoDB;

-- 28. Audit Logs Table
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `user_name` VARCHAR(60) DEFAULT 'System',
  `action` VARCHAR(50) NOT NULL,
  `entity` VARCHAR(50) NOT NULL,
  `entity_id` VARCHAR(50) NULL,
  `details` TEXT NULL,
  `ip_address` VARCHAR(50) DEFAULT '127.0.0.1',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Indexes for maximum query performance
CREATE INDEX `idx_prod_cat` ON `products`(`category_id`);
CREATE INDEX `idx_prod_sku` ON `products`(`sku`);
CREATE INDEX `idx_prod_barcode` ON `products`(`barcode`);
CREATE INDEX `idx_order_num` ON `orders`(`order_number`);
CREATE INDEX `idx_inv_num` ON `invoices`(`invoice_number`);
CREATE INDEX `idx_cust_phone` ON `customers`(`phone`);
