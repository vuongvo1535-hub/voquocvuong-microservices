# Đồ án Microservices - Võ Quốc Vương
## Đề tài: Hệ thống Quản lý Bán hàng (E-Commerce)

### Cấu trúc dự án:
- `backend/product-service`: Quản lý danh mục & sản phẩm (Port 8081, Database: product_db)
- `backend/order-service`: Quản lý đơn hàng & chi tiết đơn hàng (Port 8082, Database: order_db)
- `frontend/admin`: Giao diện dành cho quản trị viên
- `frontend/client`: Giao diện dành cho khách hàng

### Hướng dẫn chạy:
1. Khởi động Product Service (Port 8081):
   ```bash
   cd backend/product-service
   ./mvnw spring-boot:run
   ```
2. Khởi động Order Service (Port 8082):
   ```bash
   cd backend/order-service
   ./mvnw spring-boot:run
   ```
