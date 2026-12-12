import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { productService } from "../../services/productService";
import ProductCard from "../../components/ProductCard";

function getCategoryVisual(categoryName = "") {
  const lower = categoryName.toLowerCase();
  if (lower.includes("nuoc") || lower.includes("nước")) {
    return { icon: "🥤", bg: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", tint: "#2563eb" };
  }
  if (lower.includes("banh") || lower.includes("bánh") || lower.includes("snack")) {
    return { icon: "🍪", bg: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)", tint: "#d97706" };
  }
  if (lower.includes("mi") || lower.includes("mì") || lower.includes("an") || lower.includes("ăn")) {
    return { icon: "🍜", bg: "linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)", tint: "#e11d48" };
  }
  return { icon: "🛍️", bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)", tint: "#059669" };
}

export default function ProductDetailPage({ onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [addedToast, setAddedToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setQty(1);
    setAddedToast("");
    window.scrollTo({ top: 0, behavior: "smooth" });

    productService
      .getDetail(id)
      .then((data) => {
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Không tìm thấy sản phẩm này!");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="detail-page">
        <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--text-secondary)" }}>
          Đang tải chi tiết sản phẩm...
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="detail-page">
        <div className="card" style={{ padding: 32, textAlign: "center" }}>
          <p className="error-banner" style={{ maxWidth: 460, margin: "0 auto 16px" }}>
            {error || "Sản phẩm không tồn tại."}
          </p>
          <Link to="/products" className="btn btn-primary">
            ← Quay lại kệ hàng
          </Link>
        </div>
      </div>
    );
  }

  const stock = product.quantity ?? 0;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock < 10;
  const visual = getCategoryVisual(product.categoryName);

  function handleAdd() {
    if (isOutOfStock) return;
    onAddToCart(product, qty);
    setAddedToast(`Đã thêm ${qty} × "${product.name}" vào giỏ hàng!`);
    setTimeout(() => setAddedToast(""), 3000);
  }

  function handleBuyNow() {
    if (isOutOfStock) return;
    onAddToCart(product, qty);
    navigate("/cart");
  }

  return (
    <div className="detail-page">
      {/* Breadcrumb */}
      <nav className="detail-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/products">Sản phẩm</Link>
        {product.categoryName && (
          <>
            <span>/</span>
            <span className="crumb-cat">{product.categoryName}</span>
          </>
        )}
        <span>/</span>
        <span className="crumb-current">{product.name}</span>
      </nav>

      {/* Main 2-column Hero */}
      <div className="detail-hero-card">
        {/* Left: Visual Showcase */}
        <div className="detail-media-col">
          <div className="detail-showcase" style={{ background: visual.bg }}>
            <div className="detail-showcase-top">
              <span className="detail-pill-cat">{product.categoryName || "Tiện lợi"}</span>
              {product.brandName && (
                <span className="detail-pill-brand">✨ {product.brandName}</span>
              )}
            </div>
            <div className="detail-big-icon" role="img" aria-label={product.name}>
              {visual.icon}
            </div>
            <div className="detail-showcase-sku">
              Mã SP: VNG-{String(product.id).padStart(4, "0")}
            </div>
          </div>

          <div className="detail-perks">
            <div className="detail-perk-item">
              <span className="perk-icon">🚚</span>
              <div>
                <strong>Giao nhanh 30p</strong>
                <span>Nội thành tiện lợi</span>
              </div>
            </div>
            <div className="detail-perk-item">
              <span className="perk-icon">✅</span>
              <div>
                <strong>Chính hãng 100%</strong>
                <span>Date mới mỗi ngày</span>
              </div>
            </div>
            <div className="detail-perk-item">
              <span className="perk-icon">🔄</span>
              <div>
                <strong>Đổi trả 24h</strong>
                <span>Miễn phí lỗi NSX</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="detail-info-col">
          <div className="detail-meta-row">
            {product.brandName && (
              <span className="detail-brand-tag">{product.brandName}</span>
            )}
            <span className={`detail-stock-badge ${isOutOfStock ? "out" : isLowStock ? "low" : "in"}`}>
              {isOutOfStock ? "● Hết hàng" : isLowStock ? `● Sắp hết (còn ${stock})` : `● Còn hàng (${stock})`}
            </span>
          </div>

          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-price-box">
            <span className="detail-price-value">
              {Number(product.price).toLocaleString("vi-VN")} đ
            </span>
            <span className="detail-price-note">Đã bao gồm VAT • Giá niêm yết tại VngCite Mart</span>
          </div>

          <div className="detail-description">
            <h3>Mô tả sản phẩm</h3>
            <p>
              {product.description ||
                "Sản phẩm tiện lợi chính hãng phân phối bởi VngCite Mart, đảm bảo chất lượng và hạn sử dụng mới nhất."}
            </p>
          </div>

          <div className="detail-specs-grid">
            <div className="spec-item">
              <span className="spec-label">Danh mục</span>
              <span className="spec-val">{product.categoryName || "Chưa phân loại"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Thương hiệu</span>
              <span className="spec-val">{product.brandName || "VngCite"}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Mã sản phẩm</span>
              <span className="spec-val">#VNG-{String(product.id).padStart(4, "0")}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Tồn kho</span>
              <span className="spec-val">{stock} sản phẩm</span>
            </div>
          </div>

          {addedToast && <div className="detail-toast">✓ {addedToast}</div>}

          <div className="detail-purchase-bar">
            <div className="qty-stepper" aria-label="Chọn số lượng">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={isOutOfStock || qty <= 1}
              >
                −
              </button>
              <input
                type="number"
                min="1"
                max={Math.max(1, stock)}
                value={qty}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setQty(stock > 0 ? Math.min(val, stock) : 1);
                }}
              />
              <button
                type="button"
                onClick={() => setQty((q) => (stock > 0 ? Math.min(stock, q + 1) : q + 1))}
                disabled={isOutOfStock || (stock > 0 && qty >= stock)}
              >
                +
              </button>
            </div>

            <div className="detail-cta-group">
              <button
                type="button"
                className="btn btn-outline detail-btn"
                onClick={handleAdd}
                disabled={isOutOfStock}
              >
                🛒 Thêm vào giỏ
              </button>
              <button
                type="button"
                className="btn btn-primary detail-btn"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
              >
                ⚡ Mua ngay
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      <section className="related-section">
        <div className="related-header">
          <div>
            <h2>Sản phẩm liên quan</h2>
            <p className="page-subtitle">
              Gợi ý cùng danh mục hoặc thương hiệu từ Product Service (8081)
            </p>
          </div>
          <Link to="/products" className="btn btn-outline btn-sm">
            Xem tất cả →
          </Link>
        </div>

        {relatedProducts.length === 0 ? (
          <div className="card" style={{ textAlign: "center", color: "var(--text-secondary)" }}>
            Chưa có sản phẩm liên quan khác.
          </div>
        ) : (
          <div className="related-grid">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} onAddToCart={onAddToCart} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
