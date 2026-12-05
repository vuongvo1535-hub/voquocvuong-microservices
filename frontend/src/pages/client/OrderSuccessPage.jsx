import { Link, useLocation } from "react-router-dom";

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="card success-card">
      <h2>🎉 Đặt hàng thành công tại VngCite Mart!</h2>
      {order ? (
        <div className="order-summary">
          <p><strong>Mã đơn hàng:</strong> #{order.id}</p>
          <p><strong>Khách hàng:</strong> {order.customerName}</p>
          <p><strong>Trạng thái:</strong> {order.status}</p>
          <p><strong>Tổng tiền:</strong> <span className="product-price">{Number(order.totalAmount).toLocaleString("vi-VN")} đ</span></p>
        </div>
      ) : (
        <p>Đơn hàng của bạn đã được ghi nhận vào hệ thống.</p>
      )}
      <Link to="/products" className="btn-hero">
        Tiếp tục mua sắm
      </Link>
    </div>
  );
}
