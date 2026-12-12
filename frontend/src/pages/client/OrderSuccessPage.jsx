import { Link, useLocation } from "react-router-dom";

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="card success-card">
      <div className="success-icon">✓</div>
      <h2 style={{ margin: "0 0 6px" }}>Đặt hàng thành công!</h2>
      <p className="page-subtitle">Cảm ơn bạn đã mua sắm tại VngCite Mart.</p>
      {order ? (
        <div className="order-summary">
          <p>
            <span>Mã đơn hàng</span>
            <strong>#{order.id}</strong>
          </p>
          <p>
            <span>Khách hàng</span>
            <strong>{order.customerName}</strong>
          </p>
          <p>
            <span>Trạng thái</span>
            <span className="badge badge-pending">{order.status}</span>
          </p>
          <p>
            <span>Tổng thanh toán</span>
            <strong className="product-price">
              {Number(order.totalAmount).toLocaleString("vi-VN")} đ
            </strong>
          </p>
        </div>
      ) : (
        <p style={{ margin: "20px 0" }}>Đơn hàng của bạn đã được ghi nhận vào hệ thống.</p>
      )}
      <div className="hero-actions">
        <Link to="/products" className="btn btn-primary">
          Tiếp tục mua sắm
        </Link>
        <Link to="/admin/orders" className="btn btn-outline">
          Xem đơn trong Admin
        </Link>
      </div>
    </div>
  );
}
