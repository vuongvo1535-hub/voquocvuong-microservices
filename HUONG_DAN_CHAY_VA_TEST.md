# HƯỚNG DẪN CHẠY, KIỂM THỬ & BẢO VỆ ĐỒ ÁN – VNGCITE MART

- **Sinh viên:** Võ Quốc Vương – **MSSV:** `2124110116`
- **Đề tài:** Đề tài A – Hệ thống Quản lý Bán hàng Cửa hàng Tiện lợi **VngCite Mart** (Spring Boot & Microservices)
- **GitHub:** https://github.com/vuongvo1535-hub/voquocvuong-microservices

---

## PHẦN 1: CÁCH BẬT HỆ THỐNG ĐỂ CHẠY

### Bước 1: Bật dịch vụ nền (MySQL & RabbitMQ)
1. **MySQL (XAMPP):** Mở **XAMPP Control Panel** ➔ bấm **Start** ở dòng **MySQL** (cổng `3306`, hiện nền xanh lá là xong).
   - *(Nếu chạy trên máy mới chưa có DB, mở `http://localhost/phpmyadmin` rồi Import 2 file trong thư mục `database/`: `product_db.sql` và `order_db.sql`.)*
2. **RabbitMQ Server:** Chạy lệnh sau trong PowerShell (quyền Administrator) để bật dịch vụ RabbitMQ:
   ```powershell
   Start-Service RabbitMQ
   Get-Service RabbitMQ
   ```
   *(Trạng thái hiện `Running` là được; kiểm tra giao diện tại `http://localhost:15672` với tài khoản `guest` / `guest`.)*

### Bước 2: Mở 3 cửa sổ Terminal (PowerShell) để chạy 3 thành phần
*(Trong VS Code nhấn `` Ctrl + ` `` để mở Terminal, bấm dấu `+` góc phải để mở thêm 2 tab)*

- **Terminal 1 – Product Service (Port `8081`):**
  ```powershell
  cd D:\voquocvuong-microservices\backend\product-service
  .\mvnw.cmd -o spring-boot:run
  ```
  > Chờ hiện `Started ProductServiceApplication`

- **Terminal 2 – Order Service (Port `8082`):**
  ```powershell
  cd D:\voquocvuong-microservices\backend\order-service
  .\mvnw.cmd -o spring-boot:run
  ```
  > Chờ hiện `Started OrderServiceApplication`

- **Terminal 3 – Frontend ReactJS (Port `5173`):**
  ```powershell
  cd D:\voquocvuong-microservices\frontend
  npm.cmd run dev
  ```
  > Chờ hiện `Local: http://localhost:5173/`

### Các đường dẫn truy cập nhanh
| Thành phần | Đường dẫn | Tài khoản (nếu có) |
| :--- | :--- | :--- |
| **Trang Khách hàng (Client)** | http://localhost:5173/ | `user` / `123456` |
| **Trang Đăng nhập** | http://localhost:5173/login | Có nút đăng nhập 1 chạm |
| **Trang Quản trị (Admin)** | http://localhost:5173/admin | `admin` / `123456` |
| **Product Service API** | http://localhost:8081/api/products | — |
| **Order Service API** | http://localhost:8082/api/orders | — |
| **RabbitMQ Management** | http://localhost:15672/ | `guest` / `guest` |
| **phpMyAdmin (MySQL)** | http://localhost/phpmyadmin/ | `root` (mật khẩu trống) |

*(Để tắt hệ thống: bấm vào từng Terminal nhấn **`Ctrl + C`**)*

---

## PHẦN 2: KỊCH BẢN TEST CÁC CHỨC NĂNG (DEMO TRƯỚC GIẢNG VIÊN)

### 1. Test luồng Khách hàng + RestClient (Đồng bộ) + RabbitMQ Trừ kho (Bất đồng bộ)
1. Mở http://localhost:5173/products, ghi nhớ tồn kho của sản phẩm **Nuoc tang luc Sting Dau 330ml** (ví dụ đang còn `100`).
2. Bấm vào tên sản phẩm ➔ xem trang **Chi tiết sản phẩm & 4 Sản phẩm liên quan** (`/products/2`).
3. Chọn số lượng `2` ➔ bấm **Thêm vào giỏ** ➔ vào **Giỏ hàng** (`/cart`) ➔ nhập tên, email ➔ bấm **Đặt hàng**.
4. **Kết quả kiểm chứng:**
   - Order Service gọi **RestClient** sang Product Service lấy giá bán chính xác và kiểm tra tồn kho.
   - Đơn hàng tạo thành công (trạng thái `PENDING`).
   - Quay lại `/products` bấm **F5** ➔ tồn kho tự động giảm từ `100` xuống `98` nhờ **RabbitMQ** (`inventory.queue`).
   - Xem log Terminal `order-service` thấy `EmailConsumer` nhận message từ `email.queue`.

### 2. Test Đăng nhập & Phân quyền (Mock Authentication)
1. Khi chưa đăng nhập, truy cập thẳng http://localhost:5173/admin ➔ hệ thống tự chặn và chuyển về `/login` kèm thông báo.
2. Bấm nút **🛡️ Quản trị viên (`admin / 123456`)** ➔ đăng nhập thành công và vào Dashboard `/admin`.

### 3. Test Hủy đơn hàng & Hoàn tồn kho tự động (RabbitMQ)
1. Trong Admin, vào **Kinh doanh & Bán hàng ➔ Đơn hàng** (`/admin/orders`).
2. Bấm nút **Hủy đơn** ở đơn vừa đặt ➔ trạng thái chuyển thành `CANCELLED`.
3. Kiểm tra lại tồn kho sản phẩm ➔ tồn kho tự động cộng hoàn từ `98` về `100` nhờ **RabbitMQ** (`inventory.restore.queue`).
4. Thử bấm **Hoàn thành (`COMPLETED`)** cho 1 đơn khác ➔ nút hủy đơn bị khóa / API chặn không cho hủy đơn đã hoàn thành.

### 4. Test Quản lý Kho & Lập Phiếu nhập kho (Goods Receipt)
1. Vào **Quản lý Hàng hóa ➔ Kho hàng** (`/admin/inventory`).
2. Bấm **+ Lập phiếu nhập kho** ➔ chọn Nhà cung cấp, nhập ghi chú hóa đơn, bấm **+ Thêm dòng sản phẩm**, nhập số lượng & giá vốn ➔ bấm **✅ Xác nhận nhập kho**.
3. Tồn kho tự động cộng lên; chuyển sang tab **🧾 Lịch sử Phiếu nhập kho** ➔ bấm **Xem phiếu** để xem chi tiết & in phiếu.

### 5. Test CRUD Danh mục, Thương hiệu, Sản phẩm & Thùng rác
1. Vào **Danh mục** (`/admin/categories`), **Thương hiệu** (`/admin/brands`), **Sản phẩm** (`/admin/products`):
   - Thử để trống tên hoặc nhập giá âm ➔ xem thông báo **Validation** trả về từ Backend (`400 Bad Request`).
   - Thử bấm **Chi tiết** trên 1 dòng sản phẩm ➔ xem popup thông số + danh sách sản phẩm liên quan.
   - Thử bấm **Xóa** 1 mục ➔ vào **Hệ thống & Tiện ích ➔ Thùng rác** (`/admin/trash`) bấm **Khôi phục**.

### 6. Test RabbitMQ khi Consumer tạm dừng (Lab 04 & Lab 05)
1. Tắt tạm **Terminal 1 (`product-service`)** bằng `Ctrl + C`.
2. Đặt 1 đơn hàng mới (hoặc hủy 1 đơn cũ) ➔ mở `http://localhost:15672` tab **Queues** sẽ thấy message nằm chờ an toàn trong `inventory.queue` / `inventory.restore.queue` (`Ready = 1`).
3. Chạy lại `product-service` ➔ quay lại RabbitMQ thấy `Ready` về `0` và tồn kho trong MySQL đã được cập nhật tự động.

### 7. Test API bằng Postman
1. Mở app **Postman** ➔ bấm **Import** ➔ chọn file `postman/VngCite_Mart_Postman_Collection.json`.
2. Chạy lần lượt các request trong 2 thư mục:
   - **1. Product Service (Port 8081):** Categories, Brands, Products, Detail, Related, Validation 400.
   - **2. Order Service (Port 8082):** Get Orders, Get Product via RestClient, Create Order, Cancel Order.

---

## PHẦN 3: TÓM TẮT NHANH ĐỂ TRẢ LỜI VẤN ĐÁP

| Khái niệm | Giải thích ngắn gọn | Vị trí trong code |
| :--- | :--- | :--- |
| **DTO (Record)** | Object trung gian nhận/trả dữ liệu API, không trả trực tiếp Entity để bảo mật & gọn nhẹ. | `backend/*/dto/` (`ProductRequest`, `ProductDetailResponse`, `OrderRequest`, `StockReceiptRequest`) |
| **Validation** | Chặn dữ liệu sai/rỗng/âm bằng `@NotBlank`, `@Positive`, `@Min` + `@Valid`. | Các file `*Request.java` & `*Controller.java` |
| **Global Exception Handling** | Bắt lỗi tập trung (`@RestControllerAdvice`) trả JSON chuẩn `400/404/503`, không lộ lỗi nội bộ. | `exception/GlobalExceptionHandler.java` |
| **Giao tiếp Đồng bộ (`RestClient`)** | Order Service gọi HTTP sang Product Service lấy giá & kiểm tra tồn kho ngay lúc đặt hàng. | `order-service/client/ProductClient.java` |
| **Giao tiếp Bất đồng bộ (`RabbitMQ`)** | Gửi sự kiện JSON qua `order.exchange` ➔ 3 queue (`email.queue`, `inventory.queue`, `inventory.restore.queue`). | `order-service/messaging/OrderEventProducer.java`, `product-service/messaging/InventoryConsumer.java` |
| **CORS** | Cho phép Frontend (`5173`) gọi API sang Backend (`8081`, `8082`). | `config/CorsConfig.java` |
| **Mock Authentication** | Giả lập đăng nhập 2 vai trò (`Admin`/`Customer`) tập trung tại 1 file để Giai đoạn 2 thay bằng JWT. | `frontend/src/services/authService.js`, `LoginPage.jsx` |
