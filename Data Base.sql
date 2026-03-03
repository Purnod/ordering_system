DROP DATABASE IF EXISTS abeys_kitchen;
CREATE DATABASE abeys_kitchen;
USE abeys_kitchen;

-- =========================
-- Main Orders Table
-- =========================
DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    customer_name VARCHAR(255),
    
    order_type ENUM('Dine-In', 'Takeaway', 'Delivery') NOT NULL,
    payment_method ENUM('Cash', 'Card') NOT NULL,
    
    subtotal DECIMAL(10,2) NOT NULL,
    vat DECIMAL(10,2) DEFAULT 0.00,
    service_charge DECIMAL(10,2) DEFAULT 0.00,
    card_fee DECIMAL(10,2) DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL,
    
    change_amount DECIMAL(10,2) DEFAULT 0.00,
    
    status ENUM('Pending', 'Completed') DEFAULT 'Pending',
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME NULL
);

-- =========================
-- Order Items Table
-- =========================
DROP TABLE IF EXISTS order_items;
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    order_id INT NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    instruction VARCHAR(255) ,
    
    FOREIGN KEY (order_id) REFERENCES orders(id) 
    ON DELETE CASCADE
);

-- =========================
-- Get the variable types of the tables
-- =========================
DESCRIBE orders;
DESCRIBE order_items;

-- =========================
-- Display the full tables
-- =========================
USE abeys_kitchen;
SELECT * FROM orders;

USE abeys_kitchen;
SELECT * FROM order_items;

-- =========================
-- Display the pending order from the  tables
-- =========================

USE abeys_kitchen;
SELECT * FROM orders WHERE status='pending';

USE abeys_kitchen;
SELECT * FROM order_items WHERE status='pending';

-- =========================
-- Display the completed order from the  tables
-- =========================

USE abeys_kitchen;
SELECT * FROM orders WHERE status='completed';

USE abeys_kitchen;
SELECT * FROM order_items WHERE status='completed';

-- =========================
-- Reset Tables
-- =========================

USE abeys_kitchen;
SET SQL_SAFE_UPDATES = 0;
DELETE FROM order_items;
DELETE FROM orders;
SET SQL_SAFE_UPDATES = 1;
