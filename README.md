# VngCite Mart – Hệ thống Quản lý Bán hàng Cửa hàng Tiện lợi (Microservices)

> Đồ án môn **Lập trình Web 3 – Spring Boot & Microservices** (Giai đoạn 1 – Lab 05).

---

## 1. Thông tin sinh viên & Đề tài
- **Sinh viên thực hiện:** Võ Quốc Vương
- **MSSV:** `2124110116`
- **Đề tài:** Đề tài A – Hệ thống Quản lý Bán hàng Cửa hàng Tiện lợi **VngCite (VngCite Mart)**
- **GitHub:** https://github.com/vuongvo1535-hub/voquocvuong-microservices

---

## 2. Kiến trúc hệ thống & Danh sách Microservices

![Sơ đồ kiến trúc Microservices VngCite Mart](./docs/kien-truc-microservices.png)

| Thành phần | Công nghệ | Port | Database | Vai trò chính |
| :--- | :--- | :---: | :--- | :--- |
| **Frontend Web** | ReactJS (Vite) + Axios + React Router | `5173` | `localStorage` | Giao diện Client & Admin, Mock Auth (`authService.js`) |
| **Product Service** | Spring Boot 4.2 + Spring Data JPA | `8081` | `product_db` (MySQL) | Quản lý Danh mục, Thương hiệu, Sản phẩm, SP liên quan & tồn kho |
| **Order Service** | Spring Boot 4.2 + RestClient + AMQP | `8082` | `order_db` (MySQL) | Quản lý Đơn hàng, Chi tiết đơn, gọi RestClient & gửi sự kiện RabbitMQ |
| **RabbitMQ Broker** | RabbitMQ 4.4 (AMQP) | `5672` / `15672` | — | Xử lý bất đồng bộ: `email.queue`, `inventory.queue`, `inventory.restore.queue` |

---

## 3. Công nghệ sử dụng
- **Backend:** Java 21, Spring Boot 4.2.0, Spring Data JPA, Jakarta Validation, Spring `RestClient`, Spring AMQP (RabbitMQ), Jackson 3, SLF4J / Logback.
- **Frontend:** ReactJS, Vite, Axios, React Router DOM, CSS hiện đại (Responsive Client & Admin).
- **Database:** MySQL (XAMPP – áp dụng mô hình *Database per Service*: `product_db` và `order_db` độc lập).

---

## 4. Các chức năng & Quy trình nghiệp vụ đã hoàn thành

### 4.1. Phân hệ Khách hàng (Client)
- **Trang chủ & Kệ hàng:** Hiển thị sản phẩm kèm thương hiệu, tìm kiếm theo từ khóa và lọc theo danh mục.
- **Chi tiết sản phẩm & Sản phẩm liên quan:** Layout 2 cột hiện đại gọi `GET /api/products/{id}/detail` hiển thị thông số, tồn kho, bộ chọn số lượng và lưới 4 sản phẩm liên quan (ưu tiên cùng danh mục / cùng thương hiệu).
- **Giỏ hàng & Đặt hàng:** Thêm/cập nhật/xóa giỏ hàng, nhập thông tin nhận hàng và tạo đơn hàng trực tiếp.

### 4.2. Phân hệ Quản trị (Admin)
- **Tổng quan (Dashboard):** Thống kê doanh thu, đơn hàng, tồn kho thấp, biểu đồ trạng thái và đơn mới nhất.
- **Quản lý Hàng hóa:** CRUD **Danh mục** (`categories`), **Thương hiệu** (`brands`), **Sản phẩm** (`products` + popup Chi tiết & SP liên quan) và **Kho hàng** (nhập kho nhanh `+10`, `+50`, tùy chỉnh).
- **Quản lý Kinh doanh:** **Đơn hàng** (xác nhận, hoàn thành, hủy đơn), **Khách hàng**, **Báo cáo doanh thu**.
- **Hệ thống & Tiện ích:** **Thùng rác** (khôi phục/xóa vĩnh viễn Danh mục, Thương hiệu, Sản phẩm), giám sát trạng thái Microservices & RabbitMQ.

### 4.3. Hai quy trình nghiệp vụ chính (Kết hợp RestClient & RabbitMQ)
1. **Quy trình Đặt hàng (`POST /api/orders`):**
   - Client đặt hàng ➔ **Order Service** dùng `RestClient` gọi **Product Service** (`GET /api/products/{id}`) kiểm tra tồn kho & lấy giá thực tế ➔ Lưu đơn hàng (`PENDING`) vào `order_db` ➔ Phát sự kiện `order.created` lên RabbitMQ (`order.exchange`) ➔ `EmailConsumer` xử lý `email.queue` và `InventoryConsumer` (Product Service) nhận `inventory.queue` tự động **trừ tồn kho**.
2. **Quy trình Hủy đơn hàng (`PUT /api/orders/{id}/cancel`):**
   - Admin hủy đơn ➔ **Order Service** kiểm tra trạng thái (chặn hủy nếu đã `COMPLETED`) ➔ Cập nhật `CANCELLED` ➔ Phát sự kiện `order.cancelled` lên RabbitMQ ➔ `InventoryConsumer` nhận `inventory.restore.queue` tự động **hoàn lại tồn kho**.

---

## 5. Hướng dẫn chạy nhanh (Local)
1. Khởi động **MySQL (XAMPP)** (mở XAMPP Control Panel ➔ bấm **Start** ở MySQL, cổng `3306`) và nạp 2 file SQL trong thư mục [`database/`](./database/).
2. Khởi động **RabbitMQ Server** (chạy PowerShell với quyền Administrator):
   ```powershell
   # Bật dịch vụ RabbitMQ (AMQP :5672, Management UI :15672 - guest / guest)
   Start-Service RabbitMQ
   Get-Service RabbitMQ
   ```
3. Chạy các dịch vụ (mở 3 cửa sổ Terminal riêng biệt, thêm `-o` để chạy offline nhanh hơn):
   ```powershell
   # Product Service (Port 8081)
   cd backend/product-service; .\mvnw.cmd -o spring-boot:run

   # Order Service (Port 8082)
   cd backend/order-service; .\mvnw.cmd -o spring-boot:run

   # Frontend ReactJS (Port 5173)
   cd frontend; npm.cmd install; npm.cmd run dev
   ```

---

## 6. Tài liệu đồ án & Kiểm thử
- **Tài liệu Phân tích & Thiết kế (V2):** [`VoQuocVuong_MS_V2.docx`](./VoQuocVuong_MS_V2.docx)
- **Bảng tự kiểm thử (3 Sheet: CRUD, Technical, Business):** [`VoQuocVuong_2124110116.xlsx`](./VoQuocVuong_2124110116.xlsx)
- **Postman Collection:** [`postman/VngCite_Mart_Postman_Collection.json`](./postman/VngCite_Mart_Postman_Collection.json)
