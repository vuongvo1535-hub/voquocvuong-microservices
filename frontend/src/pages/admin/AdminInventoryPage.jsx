import { useEffect, useState } from "react";
import { productService } from "../../services/productService";

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [filterLow, setFilterLow] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await productService.getAll();
    setProducts(data);
  }

  async function handleRestock(product, addQty) {
    if (!addQty || addQty <= 0) return;
    try {
      setUpdatingId(product.id);
      await productService.update(product.id, {
        name: product.name,
        price: product.price,
        quantity: (product.quantity ?? 0) + addQty,
        description: product.description,
        categoryId: product.categoryId,
        brandId: product.brandId,
      });
      await load();
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi cập nhật tồn kho!");
    } finally {
      setUpdatingId(null);
    }
  }

  function handleCustomRestock(product) {
    const val = prompt(`Nhập số lượng muốn thêm vào kho cho "${product.name}":`, "20");
    if (val === null) return;
    const num = parseInt(val, 10);
    if (isNaN(num) || num <= 0) {
      alert("Vui lòng nhập số nguyên dương!");
      return;
    }
    handleRestock(product, num);
  }

  const totalStock = products.reduce((sum, p) => sum + (p.quantity ?? 0), 0);
  const lowCount = products.filter((p) => (p.quantity ?? 0) < 60).length;

  const filtered = products.filter((p) => {
    const matchLow = filterLow ? (p.quantity ?? 0) < 60 : true;
    const matchKey = keyword.trim()
      ? p.name.toLowerCase().includes(keyword.trim().toLowerCase())
      : true;
    return matchLow && matchKey;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Kho hàng</h2>
          <p className="page-subtitle">Theo dõi số lượng tồn kho và nhập hàng nhanh vào Product Service (8081)</p>
        </div>
      </div>

      <div className="features-grid" style={{ marginBottom: 20 }}>
        <div className="feature-card">
          <p className="stat-label">Tổng số lượng tồn kho</p>
          <p className="stat-num">{totalStock}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Mặt hàng sắp hết (&lt; 60)</p>
          <p className="stat-num" style={{ color: lowCount > 0 ? "var(--amber)" : "var(--emerald)" }}>
            {lowCount}
          </p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Tổng mã sản phẩm</p>
          <p className="stat-num">{products.length}</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-bar">
            <button className={!filterLow ? "filter-btn active" : "filter-btn"} onClick={() => setFilterLow(false)}>
              Tất cả ({products.length})
            </button>
            <button className={filterLow ? "filter-btn active" : "filter-btn"} onClick={() => setFilterLow(true)}>
              Sắp hết hàng ({lowCount})
            </button>
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="Tìm tên sản phẩm trong kho..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sản phẩm</th>
                <th>Danh mục</th>
                <th>Tồn kho hiện tại</th>
                <th>Trạng thái</th>
                <th>Nhập kho nhanh</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const qty = p.quantity ?? 0;
                const isLow = qty < 60;
                return (
                  <tr key={p.id}>
                    <td>#{p.id}</td>
                    <td><strong>{p.name}</strong></td>
                    <td style={{ color: "var(--text-secondary)" }}>{p.categoryName || "—"}</td>
                    <td><strong>{qty}</strong></td>
                    <td>
                      <span className={`badge ${isLow ? "badge-pending" : "badge-completed"}`}>
                        {isLow ? "Sắp hết" : "Đủ hàng"}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-outline btn-sm"
                          disabled={updatingId === p.id}
                          onClick={() => handleRestock(p, 10)}
                        >
                          +10
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          disabled={updatingId === p.id}
                          onClick={() => handleRestock(p, 50)}
                        >
                          +50
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={updatingId === p.id}
                          onClick={() => handleCustomRestock(p)}
                        >
                          Nhập SL
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
