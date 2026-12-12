# VngCite Mart – Hệ thống Quản lý Bán hàng Cửa hàng Tiện lợi (Microservices)

## 1. Thông tin sinh viên & Đề tài
- **Sinh viên:** Võ Quốc Vương – MSSV: `2124110116`
- **Đề tài:** Đề tài A – Quản lý bán hàng (Cửa hàng Tiện lợi VngCite Mart)

## 2. Danh sách Microservices, Port & Database
| Thành phần | Công nghệ | Port | Database |
| :--- | :--- | :---: | :--- |
| **Product Service** | Spring Boot 4.2 + Spring Data JPA | `8081` | `product_db` (MySQL) |
| **Order Service** | Spring Boot 4.2 + RestClient + RabbitMQ | `8082` | `order_db` (MySQL) |
| **Frontend Web** | ReactJS (Vite) + Axios + React Router | `5173` | - |
| **Message Broker** | RabbitMQ Server | `5672` / `15672` | - |

## 3. Công nghệ sử dụng
- **Backend:** Java 21, Spring Boot 4.2, Spring Data JPA, Jakarta Validation, RestClient, Spring AMQP (RabbitMQ), SLF4J Logging.
- **Frontend:** ReactJS, Vite, Axios, React Router DOM, Mock Authentication (`authService.js`).
- **Database:** MySQL (XAMPP – tách riêng 2 database `product_db` và `order_db`).

## 4. Các chức năng & Quy trình nghiệp vụ đã hoàn thành
- **CRUD đầy đủ:** Danh mục (`categories`), Sản phẩm (`products`), Đơn hàng (`orders` & `order_items`) với DTO, Validation và `GlobalExceptionHandler`.
- **Quy trình 1 – Đặt hàng (RestClient + RabbitMQ):** Client đặt hàng ➔ Order Service gọi `RestClient` sang Product Service lấy giá & thông tin ➔ Lưu đơn hàng ➔ Gửi sự kiện `order.created` qua RabbitMQ ➔ Product Service tự động trừ tồn kho.
- **Quy trình 2 – Hủy đơn hàng (RabbitMQ):** Admin hủy đơn (`PUT /api/orders/{id}/cancel`, chặn hủy nếu đã `COMPLETED`) ➔ Gửi sự kiện `order.cancelled` qua RabbitMQ ➔ Product Service hoàn lại tồn kho.
- **Tài liệu & Kiểm thử:** `VoQuocVuong_MS_V2.docx`, `VoQuocVuong_2124110116.xlsx`, `postman/VngCite_Mart_Postman_Collection.json`.
