import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { productService } from "../../services/productService";

export default function ProductDetailPage({ onAddToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    productService
      .getById(id)
      .then(setProduct)
      .catch((err) => setError(err.response?.data?.message || "Không tìm thấy sản phẩm"));
  }, [id]);

  if (error) {
    return (
      <div className="card">
        <p className="error-banner">{error}</p>
        <Link to="/products">⬅️ Quay lại danh sách</Link>
      </div>
    );
  }

  if (!product) return <p>Đang tải thông tin sản phẩm...</p>;

  return (
    <div className="card detail-card">
      <Link to="/products" className="back-link">⬅️ Quay lại kệ hàng</Link>
      <h2>{product.name}</h2>
      <p><strong>Danh mục:</strong> {product.categoryName || "Chưa phân loại"}</p>
      <p className="product-price">{Number(product.price).toLocaleString("vi-VN")} đ</p>
      <p><strong>Tồn kho:</strong> {product.quantity}</p>
      <p><strong>Mô tả:</strong> {product.description}</p>
      <div className="product-actions" style={{ maxWidth: 300 }}>
        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
          className="qty-input"
        />
        <button className="btn-primary" onClick={() => { onAddToCart(product, qty); alert("Đã thêm vào giỏ!"); }}>
          + Thêm vào giỏ
        </button>
      </div>
    </div>
  );
}
