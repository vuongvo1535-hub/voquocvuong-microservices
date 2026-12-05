import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";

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

  async function handleDelete(id) {
    if (!confirm(`Xóa danh mục #${id}?`)) return;
    try {
      await categoryService.delete(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Không thể xóa danh mục!");
    }
  }

  return (
    <div className="card">
      <h2>🗂️ Quản lý Danh mục (Product Service)</h2>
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
          placeholder="Mô tả"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          {editingId ? "Cập nhật" : "+ Thêm danh mục"}
        </button>
        {editingId && (
          <button
            type="button"
            className="btn-gray"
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
              <td><b>{c.name}</b></td>
              <td>{c.description}</td>
              <td>
                <button className="btn-sm btn-gray" onClick={() => handleEdit(c)}>Sửa</button>{" "}
                <button className="btn-sm btn-danger" onClick={() => handleDelete(c.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
