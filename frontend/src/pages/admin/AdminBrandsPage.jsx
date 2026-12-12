import { useEffect, useState } from "react";
import { brandService } from "../../services/brandService";
import { trashService } from "../../services/trashService";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await brandService.getAll();
    setBrands(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    try {
      if (editingId) {
        await brandService.update(editingId, { name, description });
        setEditingId(null);
      } else {
        await brandService.create({ name, description });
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

  function handleEdit(b) {
    setEditingId(b.id);
    setName(b.name);
    setDescription(b.description || "");
    setErrorMsg("");
  }

  async function handleDelete(b) {
    if (!confirm(`Chuyển thương hiệu "${b.name}" vào Thùng rác?`)) return;
    try {
      await brandService.delete(b.id);
      trashService.add("brand", b);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Không thể xóa thương hiệu này (có thể đang gắn với sản phẩm)!");
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Thương hiệu</h2>
          <p className="page-subtitle">Product Service • {brands.length} thương hiệu</p>
        </div>
      </div>

      <div className="card">
        {errorMsg && <div className="error-banner">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="admin-form">
          <input
            type="text"
            placeholder="Tên thương hiệu *"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Mô tả thương hiệu"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            {editingId ? "Cập nhật" : "+ Thêm thương hiệu"}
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
                <th>Tên thương hiệu</th>
                <th>Mô tả</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td><strong>{b.name}</strong></td>
                  <td style={{ color: "var(--text-secondary)" }}>{b.description}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(b)}>Sửa</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b)}>Xóa</button>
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
