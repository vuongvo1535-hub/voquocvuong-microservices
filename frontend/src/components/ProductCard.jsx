import { useState } from "react";
import { Link } from "react-router-dom";

export default function ProductCard({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="product-card">
      <div>
        <div className="product-category">{product.categoryName || "Tiện lợi"}</div>
        <Link to={`/products/${product.id}`} className="product-title">
          {product.name}
        </Link>
        <div className="product-price">{Number(product.price).toLocaleString("vi-VN")} đ</div>
        <div className="product-stock">Còn lại: {product.quantity ?? 0}</div>
        <p className="product-desc">{product.description}</p>
      </div>
      <div className="product-actions">
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          className="qty-input"
        />
        <button className="btn-primary" onClick={() => onAddToCart(product, quantity)}>
          + Thêm vào giỏ
        </button>
      </div>
    </div>
  );
}
