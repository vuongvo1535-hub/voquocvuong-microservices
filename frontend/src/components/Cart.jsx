export default function Cart({ items, onUpdateQty, onRemove, onCheckout, loading }) {
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="cart-box">
      <h3>🛒 Giỏ hàng ({items.length})</h3>
      {items.length === 0 ? (
        <p className="empty-text">Chưa có sản phẩm nào trong giỏ.</p>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">{Number(item.price).toLocaleString("vi-VN")} đ</div>
                </div>
                <div className="cart-item-controls">
                  <button onClick={() => onUpdateQty(item.id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => onUpdateQty(item.id, item.quantity + 1)}>+</button>
                  <button className="btn-remove" onClick={() => onRemove(item.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-total">
            Tổng tiền: <span>{Number(totalAmount).toLocaleString("vi-VN")} đ</span>
          </div>
          <button className="btn-checkout" onClick={onCheckout} disabled={loading}>
            {loading ? "Đang xử lý..." : "✓ Đặt hàng ngay"}
          </button>
        </>
      )}
    </div>
  );
}
