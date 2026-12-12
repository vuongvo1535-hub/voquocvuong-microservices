export default function Cart({ items, onUpdateQty, onRemove, onCheckout, loading }) {
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="cart-box">
      <div className="cart-header">
        <h3>Giỏ hàng của bạn</h3>
        <span className="cart-pill">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="empty-text">Chưa có sản phẩm nào trong giỏ.</p>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">
                    {Number(item.price).toLocaleString("vi-VN")} đ
                  </div>
                </div>
                <div className="cart-item-controls">
                  <button className="stepper-btn" onClick={() => onUpdateQty(item.id, item.quantity - 1)}>
                    −
                  </button>
                  <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>
                    {item.quantity}
                  </span>
                  <button className="stepper-btn" onClick={() => onUpdateQty(item.id, item.quantity + 1)}>
                    +
                  </button>
                  <button className="btn-remove" onClick={() => onRemove(item.id)} title="Xóa">
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <div>Tổng thanh toán</div>
            <span>{Number(totalAmount).toLocaleString("vi-VN")} đ</span>
          </div>
          <button
            className="btn btn-emerald btn-full"
            onClick={onCheckout}
            disabled={loading}
          >
            {loading ? "Đang xử lý đơn hàng..." : "✓ Đặt hàng ngay"}
          </button>
        </>
      )}
    </div>
  );
}
