# ĐỒ ÁN MICROSERVICES - VÕ QUỐC VƯƠNG
## Đề tài A: Hệ thống Quản lý Bán hàng Cửa hàng Tiện lợi VngCite (VngCite Mart)

### 1. Giới thiệu:
Hệ thống quản lý bán hàng cho chuỗi cửa hàng tiện lợi **VngCite**, chuyên cung cấp các mặt hàng tiêu dùng nhanh (nước giải khát, bánh kẹo, mì gói ăn liền, đồ dùng tiện lợi).

### 2. Kiến trúc Microservices:
- **`backend/product-service` (Port 8081):** Quản lý Danh mục (`categories`) và Sản phẩm (`products`) của cửa hàng VngCite. Kết nối Database `product_db` (MySQL/XAMPP).
- **`backend/order-service` (Port 8082):** Quản lý Đơn hàng (`orders`) và Chi tiết đơn hàng (`order_items`). Kết nối Database `order_db` (MySQL/XAMPP). Tích hợp RestClient gọi sang Product Service để lấy thông tin sản phẩm.
- **`frontend/admin`:** Giao diện nhân viên/quản lý quản lý danh mục và xem đơn hàng.
- **`frontend/client`:** Giao diện khách hàng mua sắm tại cửa hàng tiện lợi VngCite.

### 3. Hướng dẫn chạy nhanh:
1. Mở XAMPP và khởi động **MySQL**.
2. Chạy **Product Service (Port 8081)**:
   ```bash
   cd backend/product-service
   .\mvnw spring-boot:run
   ```
3. Chạy **Order Service (Port 8082)**:
   ```bash
   cd backend/order-service
   .\mvnw spring-boot:run
   ```
4. Mở trình duyệt xem Database tại: `http://localhost/phpmyadmin`
5. Mở giao diện mua sắm tại: `frontend/client/index.html`
