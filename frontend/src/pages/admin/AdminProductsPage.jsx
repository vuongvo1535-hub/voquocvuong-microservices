import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { brandService } from "../../services/brandService";
import { trashService } from "../../services/trashService";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: "",
    description: "",
    categoryId: "",
    brandId: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [prods, cats, brs] = await Promise.all([
      productService.getAll(),
      categoryService.getAll(),
      brandService.getAll().catch(() => []),
    ]);
    setProducts(prods);
    setCategories(cats);
    setBrands(brs);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    const payload = {
      name: form.name,
      price: form.price === "" ? null : Number(form.price),
      quantity: form.quantity === "" ? null : Number(form.quantity),
      description: form.description,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      brandId: form.brandId ? Number(form.brandId) : null,
    };

    try {
      if (editingId) {
        await productService.update(editingId, payload);
        setEditingId(null);
      } else {
        await productService.create(payload);
      }
      setForm({ name: "", price: "", quantity: "", description: "", categoryId: "", brandId: "" });
      load();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        setErrorMsg(Object.values(data.errors).join(" | "));
      } else {
        setErrorMsg(data?.message || "Có lỗi xảy ra!");
      }
    }
  }

  function handleEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      price: p.price,
      quantity: p.quantity,
      description: p.description || "",
      categoryId: p.categoryId || "",
      brandId: p.brandId || "",
    });
    setErrorMsg("");
  }

  async function handleDelete(p) {
    if (!confirm(`Chuyển sản phẩm "${p.name}" vào Thùng rác?`)) return;
    await productService.delete(p.id);
    trashService.add("product", p);
    load();
  }

  async function handleViewDetail(id) {
    setLoadingDetail(true);
    try {
      const data = await productService.getDetail(id);
      setDetailData(data);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Không thể tải chi tiết sản phẩm!");
    } finally {
      setLoadingDetail(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Sản phẩm</h2>
          <p className="page-subtitle">Product Service • {products.length} sản phẩm trên kệ</p>
        </div>
      </div>

      <div className="card">
        {errorMsg && <div className="error-banner">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="admin-form">
          <input
            type="text"
            placeholder="Tên sản phẩm *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            type="number"
            placeholder="Giá bán *"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <input
            type="number"
            placeholder="Tồn kho *"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={form.brandId}
            onChange={(e) => setForm({ ...form, brandId: e.target.value })}
          >
            <option value="">-- Chọn thương hiệu --</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Mô tả"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button type="submit" className="btn btn-primary">
            {editingId ? "Cập nhật" : "+ Thêm sản phẩm"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm({ name: "", price: "", quantity: "", description: "", categoryId: "", brandId: "" });
              }}
            >
              Hủy
            </button>
          )}
        </form>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên sản phẩm</th>
                <th>Danh mục</th>
                <th>Thương hiệu</th>
                <th>Giá bán</th>
                <th>Tồn kho</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ color: "var(--text-secondary)" }}>{p.categoryName || "—"}</td>
                  <td><span className="badge badge-completed">{p.brandName || "Chưa gán"}</span></td>
                  <td><strong>{Number(p.price).toLocaleString("vi-VN")} đ</strong></td>
                  <td>
                    <span className={`product-stock ${p.quantity < 10 ? "low" : ""}`}>
                      ● {p.quantity}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-outline btn-sm" onClick={() => handleViewDetail(p.id)}>
                        Chi tiết
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)}>Sửa</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(loadingDetail || detailData) && (
        <div className="modal-backdrop" onClick={() => setDetailData(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            {loadingDetail ? (
              <p style={{ textAlign: "center", padding: 24 }}>Đang tải chi tiết sản phẩm...</p>
            ) : (
              <>
                <div className="modal-header">
                  <div>
                    <span className="detail-brand-tag" style={{ marginBottom: 6, display: "inline-block" }}>
                      {detailData.product.brandName || "Chưa gán thương hiệu"}
                    </span>
                    <h3 style={{ margin: 0 }}>{detailData.product.name}</h3>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setDetailData(null)}>✕</button>
                </div>

                <div className="detail-specs-grid" style={{ marginTop: 16 }}>
                  <div className="spec-item">
                    <span className="spec-label">Mã SP</span>
                    <span className="spec-val">#{detailData.product.id}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Danh mục</span>
                    <span className="spec-val">{detailData.product.categoryName || "—"}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Giá bán</span>
                    <span className="spec-val" style={{ color: "var(--accent)" }}>
                      {Number(detailData.product.price).toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Tồn kho</span>
                    <span className="spec-val">{detailData.product.quantity}</span>
                  </div>
                </div>

                <div className="detail-description" style={{ marginTop: 14 }}>
                  <h3>Mô tả</h3>
                  <p>{detailData.product.description || "Không có mô tả."}</p>
                </div>

                <div style={{ marginTop: 18 }}>
                  <h4 style={{ margin: "0 0 10px", fontSize: 14 }}>
                    Sản phẩm liên quan ({detailData.relatedProducts?.length || 0})
                  </h4>
                  <div className="admin-related-list">
                    {(detailData.relatedProducts || []).map((rel) => (
                      <div
                        key={rel.id}
                        className="admin-related-item"
                        onClick={() => handleViewDetail(rel.id)}
                      >
                        <div>
                          <strong>{rel.name}</strong>
                          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                            {rel.categoryName || "—"} • {rel.brandName || "—"}
                          </div>
                        </div>
                        <span style={{ fontWeight: 700, color: "var(--accent)", whiteSpace: "nowrap" }}>
                          {Number(rel.price).toLocaleString("vi-VN")} đ
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="modal-footer">
                  <Link
                    to={`/products/${detailData.product.id}`}
                    className="btn btn-outline btn-sm"
                    onClick={() => setDetailData(null)}
                  >
                    Mở trang khách hàng ↗
                  </Link>
                  <button className="btn btn-primary btn-sm" onClick={() => setDetailData(null)}>
                    Đóng
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
