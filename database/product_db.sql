-- ========================================================
-- CƠ SỞ DỮ LIỆU: product_db (Dành cho Product Service - Port 8081)
-- Đề tài: Cửa hàng Tiện lợi VngCite (VngCite Mart)
-- Sinh viên thực hiện: Võ Quốc Vương
-- ========================================================

CREATE DATABASE IF NOT EXISTS `product_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `product_db`;

DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `brands`;
DROP TABLE IF EXISTS `categories`;

-- 1. Bảng categories (Danh mục ngành hàng)
CREATE TABLE `categories` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `categories` (`id`, `name`, `description`) VALUES
(1, 'Nuoc giai khat', 'Nuoc ngot, tra dong chai, nuoc tang luc'),
(2, 'Banh keo & Snack', 'Snack khoai tay, banh quy, keo'),
(3, 'Do an nhanh & Mi goi', 'Mi ly an lien, xuc xich, banh mi tuoi'),
(4, 'Do dung tien loi', 'Khan giay, ban chai, pin, ao mua');

-- 2. Bảng brands (Thương hiệu)
CREATE TABLE `brands` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `brands` (`id`, `name`, `description`) VALUES
(1, 'Coca-Cola', 'Thuong hieu nuoc giai khat hang dau the gioi'),
(2, 'Suntory PepsiCo', 'Nuoc tang luc Sting, Pepsi va snack Lay''s'),
(3, 'Acecook', 'Mi an lien Hao Hao va thuc pham nhanh'),
(4, 'Orion', 'Banh keo Chocopie va snack Han Quoc'),
(5, 'VngCite', 'Nhan hang rieng cua cua hang tien loi VngCite Mart');

-- 3. Bảng products (Sản phẩm trên kệ hàng VngCite)
CREATE TABLE `products` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `quantity` INT DEFAULT 0,
  `description` VARCHAR(255) DEFAULT NULL,
  `category_id` BIGINT DEFAULT NULL,
  `brand_id` BIGINT DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_products_category` (`category_id`),
  KEY `FK_products_brand` (`brand_id`),
  CONSTRAINT `FK_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `FK_products_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `products` (`id`, `name`, `price`, `quantity`, `description`, `category_id`, `brand_id`) VALUES
(1, 'Nuoc ngot Coca-Cola 320ml', 10000.00, 100, 'Nuoc giai khat co gas lon 320ml', 1, 1),
(2, 'Nuoc tang luc Sting Dau 330ml', 12000.00, 80, 'Vi dau thom ngon bo sung nang luong', 1, 2),
(3, 'Snack Khoai tay Lays Tu Nhien 54g', 15000.00, 60, 'Snack gion tan thom ngon', 2, 2),
(4, 'Mi Ly Hao Hao Tom Chua Cay', 11000.00, 120, 'Mi ly an lien tien loi kem nia', 3, 3),
(5, 'Banh Chocopie hop 2 cai', 14000.00, 50, 'Banh phu socola dac trung', 2, 4),
(6, 'Khan giay uot bo tui VngCite', 8000.00, 75, 'Khan giay tien loi bo tui 10 to', 4, 5);
