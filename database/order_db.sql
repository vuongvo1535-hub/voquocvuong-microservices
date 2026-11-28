-- ========================================================
-- CƠ SỞ DỮ LIỆU: order_db (Dành cho Order Service - Port 8082)
-- Đề tài: Cửa hàng Tiện lợi VngCite (VngCite Mart)
-- Sinh viên thực hiện: Võ Quốc Vương
-- ========================================================

CREATE DATABASE IF NOT EXISTS `order_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `order_db`;

-- 1. Bảng orders (Đơn hàng)
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;

CREATE TABLE `orders` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_email` VARCHAR(255) DEFAULT NULL,
  `total_amount` DECIMAL(12,2) DEFAULT 0.00,
  `status` VARCHAR(50) DEFAULT 'PENDING',
  `order_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng order_items (Chi tiết món trong đơn hàng)
CREATE TABLE `order_items` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `order_id` BIGINT NOT NULL,
  `product_id` BIGINT DEFAULT NULL,
  `product_name` VARCHAR(255) DEFAULT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `quantity` INT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_order_items_order` (`order_id`),
  CONSTRAINT `FK_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu đơn hàng VngCite Mart
INSERT INTO `orders` (`id`, `customer_name`, `customer_email`, `total_amount`, `status`, `order_date`) VALUES
(1, 'Vo Quoc Vuong', 'vuong@gmail.com', 31000.00, 'COMPLETED', NOW());

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `price`, `quantity`) VALUES
(1, 1, 1, 'Nuoc ngot Coca-Cola 320ml', 10000.00, 2),
(2, 1, 4, 'Mi Ly Hao Hao Tom Chua Cay', 11000.00, 1);
