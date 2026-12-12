import { useEffect, useState } from "react";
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
    </div>
  );
}
