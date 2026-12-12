import { useState } from "react";
import { Link } from "react-router-dom";

function getCategoryIcon(categoryName = "") {
  const lower = categoryName.toLowerCase();
  if (lower.includes("nuoc")) return "🥤";
  if (lower.includes("banh") || lower.includes("snack")) return "🍪";
  if (lower.includes("mi") || lower.includes("an")) return "🍜";
  return "🛍️";
}

export default function ProductCard({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);
  const stock = product.quantity ?? 0;

  return (
    <div className="product-card">
      <div className="product-thumb">
        <span className="product-cat-badge">{product.categoryName || "Tiện lợi"}</span>
        <span>{getCategoryIcon(product.categoryName)}</span>
      </div>
      <div className="product-body">
        <div>
          {product.brandName && (
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--accent)", marginBottom: 2 }}>
              {product.brandName}
            </div>
          )}
          <Link to={`/products/${product.id}`} className="product-title">
            {product.name}
          </Link>
          <p className="product-desc">{product.description || "Sản phẩm tiện lợi chính hãng VngCite."}</p>
        </div>
        <div>
          <div className="product-meta">
            <span className="product-price">{Number(product.price).toLocaleString("vi-VN")} đ</span>
            <span className={`product-stock ${stock < 10 ? "low" : ""}`}>
              ● Còn {stock}
            </span>
          </div>
          <div className="product-actions">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="qty-input"
            />
            <button
              className="btn btn-primary btn-full"
              onClick={() => onAddToCart(product, quantity)}
            >
              + Thêm vào giỏ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
