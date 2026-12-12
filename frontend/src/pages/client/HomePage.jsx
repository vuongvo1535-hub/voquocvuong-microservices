import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-badge">
          <span className="status-dot" />
          Spring Boot Microservices • RestClient &amp; RabbitMQ
        </div>
        <h1>VngCite Mart — Cửa hàng Tiện lợi 24/7</h1>
        <p>
          Trải nghiệm mua sắm hiện đại được xây dựng trên kiến trúc Microservices tách biệt,
          xử lý đơn hàng đồng bộ và đồng bộ tồn kho thời gian thực qua RabbitMQ.
        </p>
        <div className="hero-actions">
          <Link to="/products" className="btn btn-primary">
            Khám phá kệ hàng ➔
          </Link>
          <Link to="/admin" className="btn btn-outline">
            Mở trang Quản trị
          </Link>
        </div>
      </section>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🥤</div>
          <h3>Nước giải khát &amp; Đồ ăn nhanh</h3>
          <p>Đa dạng nước ngọt, mì ly, snack và nhu yếu phẩm luôn sẵn hàng trên kệ.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>Giao tiếp đồng bộ RestClient</h3>
          <p>Order Service gọi trực tiếp Product Service lấy đơn giá chuẩn xác khi tạo đơn.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🐇</div>
          <h3>Đồng bộ tồn kho qua RabbitMQ</h3>
          <p>Tự động trừ tồn kho khi đặt hàng và hoàn kho tức thì khi hủy đơn qua Queue.</p>
        </div>
      </div>
    </div>
  );
}
