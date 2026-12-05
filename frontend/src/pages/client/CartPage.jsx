import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { orderService } from "../../services/orderService";
import Cart from "../../components/Cart";

export default function CartPage({ cart, setCart }) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleUpdateQty(id, newQty) {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: newQty } : i)));
    }
  }

  function handleRemove(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleCheckout() {
    if (cart.length === 0) return alert("Giỏ hàng trống!");
    try {
      setLoading(true);
      const result = await orderService.create({
        customerName: customerName || "Khách hàng VngCite",
        customerEmail: customerEmail || "client@vngcite.vn",
        items: cart.map((p) => ({ productId: p.id, quantity: Number(p.quantity) })),
      });
      setCart([]);
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      alert(err.response?.data?.message || "Không thể đặt hàng!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 650, margin: "auto" }}>
      <h2>Giỏ hàng & Thanh toán</h2>
      <div className="form-group">
        <label>Tên khách hàng:</label>
        <input
          type="text"
          placeholder="Nhập họ tên..."
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Email:</label>
        <input
          type="email"
          placeholder="Nhập email..."
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
        />
      </div>
      <Cart
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onCheckout={handleCheckout}
        loading={loading}
      />
    </div>
  );
}
