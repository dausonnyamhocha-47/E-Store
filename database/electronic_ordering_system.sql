-- Electronic Ordering System Database
-- Created: 2026-02-09
-- Database normalized to 3NF (Third Normal Form)

CREATE DATABASE IF NOT EXISTS electronic_ordering_system;
USE electronic_ordering_system;

-- =====================================================
-- TABLE 1: Users (User Authentication & Management)
-- Primary key: user_id
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    address VARCHAR(255),
    city VARCHAR(50),
    postal_code VARCHAR(10),
    role ENUM('admin', 'customer', 'seller') DEFAULT 'customer',
    account_status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username),
    INDEX idx_role (role),
    INDEX idx_status (account_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 2: Categories (Product Categories)
-- Primary key: category_id
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 3: Products (Product Inventory)
-- Primary key: product_id
-- Foreign key: category_id -> categories
-- =====================================================
CREATE TABLE IF NOT EXISTS products (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    product_name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    quantity_in_stock INT NOT NULL DEFAULT 0,
    category_id INT NOT NULL,
    image_url VARCHAR(255),
    brand VARCHAR(100),
    sku VARCHAR(50) UNIQUE NOT NULL,
    weight DECIMAL(8, 3),
    dimensions VARCHAR(100),
    warranty_months INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_category FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE RESTRICT,
    INDEX idx_product_name (product_name),
    INDEX idx_category (category_id),
    INDEX idx_sku (sku),
    INDEX idx_active (is_active),
    INDEX idx_price (price)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 4: Orders (Customer Orders)
-- Primary key: order_id
-- Foreign key: user_id -> users
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery_address VARCHAR(255),
    delivery_city VARCHAR(50),
    delivery_postal_code VARCHAR(10),
    total_amount DECIMAL(12, 2) NOT NULL,
    order_status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    shipping_method ENUM('standard', 'express', 'overnight') DEFAULT 'standard',
    tracking_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_order FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_order_number (order_number),
    INDEX idx_order_status (order_status),
    INDEX idx_payment_status (payment_status),
    INDEX idx_order_date (order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 5: Order Items (Line Items in Orders)
-- Primary key: order_item_id
-- Foreign keys: order_id -> orders, product_id -> products
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    line_total DECIMAL(12, 2) NOT NULL,
    CONSTRAINT fk_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_product FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT,
    INDEX idx_order_id (order_id),
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 6: Reviews & Ratings (Product Reviews)
-- Primary key: review_id
-- Foreign keys: product_id -> products, user_id -> users
-- =====================================================
CREATE TABLE IF NOT EXISTS reviews (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    order_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_title VARCHAR(150),
    review_text TEXT,
    helpful_count INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_product_review FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    CONSTRAINT fk_user_review FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_order_review FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    UNIQUE KEY unique_review (product_id, user_id, order_id),
    INDEX idx_product_rating (product_id, rating),
    INDEX idx_user_review (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 7: Payments (Payment Transactions)
-- Primary key: payment_id
-- Foreign key: order_id -> orders
-- =====================================================
CREATE TABLE IF NOT EXISTS payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    payment_method ENUM('credit_card', 'debit_card', 'bank_transfer', 'paypal', 'cash_on_delivery') DEFAULT 'credit_card',
    amount DECIMAL(12, 2) NOT NULL,
    transaction_id VARCHAR(100) UNIQUE,
    payment_status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    payment_date TIMESTAMP,
    payment_reference VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_payment FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    INDEX idx_order_payment (order_id),
    INDEX idx_status (payment_status),
    INDEX idx_payment_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert Categories
INSERT INTO categories (category_name, description, is_active) VALUES
('Laptops', 'Personal computers and notebooks', TRUE),
('Smartphones', 'Mobile phones and devices', TRUE),
('Tablets', 'Tablet computers and accessories', TRUE),
('Accessories', 'Electronic accessories and peripherals', TRUE),
('Gaming', 'Gaming consoles and equipment', TRUE),
('Audio', 'Headphones, speakers, and audio equipment', TRUE);

-- Insert Sample Users
INSERT INTO users (username, email, password_hash, first_name, last_name, phone, role, account_status) VALUES
('admin_user', 'admin@electronicsstore.com', '$2b$10$Y9S/f0K2Y2U2U2U2U2U2U2U2U2U2U2U2U2U2U2U2', 'Admin', 'User', '1234567890', 'admin', 'active'),
('customer1', 'customer1@email.com', '$2b$10$X9S/f0K2Y2U2U2U2U2U2U2U2U2U2U2U2U2U2U2U2', 'John', 'Doe', '9876543210', 'customer', 'active'),
('customer2', 'customer2@email.com', '$2b$10$Z9S/f0K2Y2U2U2U2U2U2U2U2U2U2U2U2U2U2U2U2', 'Jane', 'Smith', '5555555555', 'customer', 'active');

-- Insert Sample Products
INSERT INTO products (product_name, description, price, quantity_in_stock, category_id, brand, sku) VALUES
('Dell XPS 13', 'Ultra-thin laptop with powerful performance', 999.99, 15, 1, 'Dell', 'DELL-XPS-13-001'),
('iPhone 15 Pro', 'Latest Apple smartphone with advanced features', 1299.99, 20, 2, 'Apple', 'APPLE-IPHONE15-001'),
('iPad Air', 'Versatile tablet for work and entertainment', 599.99, 10, 3, 'Apple', 'APPLE-IPAD-AIR-001'),
('Sony WH-1000XM5', 'Premium noise-cancelling headphones', 399.99, 30, 6, 'Sony', 'SONY-WH-1000XM5-001'),
('Samsung 65" 4K TV', 'High-definition smart television', 1199.99, 8, 1, 'Samsung', 'SAMSUNG-TV-65-001'),
('USB-C Cable 2M', 'Durable USB-C charging cable', 19.99, 100, 4, 'Generic', 'CABLE-USB-C-2M-001');

-- Create a view for average product ratings
CREATE VIEW product_ratings AS
SELECT 
    p.product_id,
    p.product_name,
    ROUND(AVG(r.rating), 2) AS average_rating,
    COUNT(r.review_id) AS review_count
FROM products p
LEFT JOIN reviews r ON p.product_id = r.product_id
GROUP BY p.product_id, p.product_name;

-- Create a view for order summary
CREATE VIEW order_summary AS
SELECT 
    o.order_id,
    o.order_number,
    CONCAT(u.first_name, ' ', u.last_name) AS customer_name,
    o.total_amount,
    o.order_status,
    o.payment_status,
    COUNT(oi.order_item_id) AS item_count,
    o.order_date
FROM orders o
JOIN users u ON o.user_id = u.user_id
LEFT JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY o.order_id;

-- =====================================================
-- INDEXES FOR OPTIMIZATION
-- =====================================================
CREATE INDEX idx_product_stock ON products(quantity_in_stock);
CREATE INDEX idx_order_total ON orders(total_amount);
