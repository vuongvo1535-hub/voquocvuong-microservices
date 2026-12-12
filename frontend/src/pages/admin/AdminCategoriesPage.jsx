import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { trashService } from "../../services/trashService";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await categoryService.getAll();
    setCategories(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    try {
      if (editingId) {
        await categoryService.update(editingId, { name, description });
        setEditingId(null);
      } else {
        await categoryService.create({ name, description });
      }
      setName("");
      setDescription("");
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

  function handleEdit(c) {
    setEditingId(c.id);
    setName(c.name);
    setDescription(c.description || "");
    setErrorMsg("");
  }

  async function handleDelete(c) {
    if (!confirm(`Chuyển danh mục "${c.name}" vào Thùng rác?`)) return;
    try {
      await categoryService.delete(c.id);
      trashService.add("category", c);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Không thể xóa danh mục!");
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Danh mục</h2>
          <p className="page-subtitle">Product Service • {categories.length} danh mục</p>
        </div>
      </div>

      <div className="card">
        {errorMsg && <div className="error-banner">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="admin-form">
          <input
            type="text"
            placeholder="Tên danh mục *"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Mô tả ngành hàng"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            {editingId ? "Cập nhật" : "+ Thêm danh mục"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setName("");
                setDescription("");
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
                <th>Tên danh mục</th>
                <th>Mô tả</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>#{c.id}</td>
                  <td><strong>{c.name}</strong></td>
                  <td style={{ color: "var(--text-secondary)" }}>{c.description}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(c)}>Sửa</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>Xóa</button>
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
