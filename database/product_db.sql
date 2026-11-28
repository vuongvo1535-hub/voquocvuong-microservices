-- ========================================================
-- CƠ SỞ DỮ LIỆU: product_db (Dành cho Product Service - Port 8081)
-- Đề tài: Cửa hàng Tiện lợi VngCite (VngCite Mart)
-- Sinh viên thực hiện: Võ Quốc Vương
-- ========================================================

CREATE DATABASE IF NOT EXISTS `product_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `product_db`;

-- 1. Bảng categories (Danh mục ngành hàng)
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;

CREATE TABLE `categories` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu danh mục
INSERT INTO `categories` (`id`, `name`, `description`) VALUES
(1, 'Nuoc giai khat', 'Nuoc ngot, tra dong chai, nuoc tang luc'),
(2, 'Banh keo & Snack', 'Snack khoai tay, banh quy, keo'),
(3, 'Do an nhanh & Mi goi', 'Mi ly an lien, xuc xich, banh mi tuoi'),
(4, 'Do dung tien loi', 'Khan giay, ban chai, pin, ao mua');

-- 2. Bảng products (Sản phẩm trên kệ hàng VngCite)
CREATE TABLE `products` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `quantity` INT DEFAULT 0,
  `description` VARCHAR(255) DEFAULT NULL,
  `category_id` BIGINT DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_products_category` (`category_id`),
  CONSTRAINT `FK_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu sản phẩm VngCite Mart
INSERT INTO `products` (`id`, `name`, `price`, `quantity`, `description`, `category_id`) VALUES
(1, 'Nuoc ngot Coca-Cola 320ml', 10000.00, 100, 'Nuoc giai khat co gas lon 320ml', 1),
(2, 'Nuoc tang luc Sting Dau 330ml', 12000.00, 80, 'Vi dau thom ngon bo sung nang luong', 1),
(3, 'Snack Khoai tay Lays Tu Nhien 54g', 15000.00, 60, 'Snack gion tan thom ngon', 2),
(4, 'Mi Ly Hao Hao Tom Chua Cay', 11000.00, 120, 'Mi ly an lien tien loi kem nia', 3),
(5, 'Banh Chocopie hop 2 cai', 14000.00, 50, 'Banh phu socola dac trung', 2),
(6, 'Khan giay uot bo tui VngCite', 8000.00, 75, 'Khan giay tien loi bo tui 10 to', 4);
