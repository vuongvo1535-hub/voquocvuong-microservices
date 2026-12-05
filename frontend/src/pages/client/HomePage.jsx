import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="home-page">
      <div className="hero-banner">
        <h1>🏪 VngCite Mart – Cửa Hàng Tiện Lợi 24/7</h1>
        <p>Nhanh chóng – Tiện lợi – Đầy đủ mặt hàng tiêu dùng thiết yếu</p>
        <Link to="/products" className="btn-hero">
          Xem kệ hàng ngay ➔
        </Link>
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <h3>🥤 Nước giải khát</h3>
          <p>Coca-Cola, Sting, trà đóng chai mát lạnh phục vụ 24/7.</p>
        </div>
        <div className="feature-card">
          <h3>🍜 Đồ ăn nhanh & Mì gói</h3>
          <p>Mì ly, snack, bánh ngọt tiện lợi cho sinh viên & dân văn phòng.</p>
        </div>
        <div className="feature-card">
          <h3>⚡ Đặt hàng Microservices</h3>
          <p>Kết nối đồng bộ Product Service (8081) & Order Service (8082).</p>
        </div>
      </div>
    </div>
  );
}
