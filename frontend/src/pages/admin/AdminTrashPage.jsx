import { useState } from "react";
import { trashService } from "../../services/trashService";
import { categoryService } from "../../services/categoryService";
import { brandService } from "../../services/brandService";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";

const TYPE_LABELS = {
  product: "Sản phẩm",
  category: "Danh mục",
  brand: "Thương hiệu",
  order: "Đơn hàng",
};

export default function AdminTrashPage() {
  const [items, setItems] = useState(() => trashService.getAll());
  const [filterType, setFilterType] = useState("ALL");
  const [busyId, setBusyId] = useState(null);

  function refresh() {
    setItems(trashService.getAll());
  }

  async function handleRestore(entry) {
    try {
      setBusyId(entry.trashId);
      const d = entry.data;
      if (entry.type === "category") {
        await categoryService.create({ name: d.name, description: d.description || "" });
      } else if (entry.type === "brand") {
        await brandService.create({ name: d.name, description: d.description || "" });
      } else if (entry.type === "product") {
        await productService.create({
          name: d.name,
          price: Number(d.price),
          quantity: Number(d.quantity ?? 0),
          description: d.description || "",
          categoryId: d.categoryId || null,
          brandId: d.brandId || null,
        });
      } else if (entry.type === "order") {
        const orderItems = (d.items || []).map((i) => ({
          productId: i.productId,
          quantity: Number(i.quantity || 1),
        }));
        if (orderItems.length === 0) {
          throw new Error("Đơn hàng không có sản phẩm để khôi phục.");
        }
        await orderService.create({
          customerName: d.customerName,
          customerEmail: d.customerEmail || "client@vngcite.vn",
          items: orderItems,
        });
      }
      trashService.remove(entry.trashId);
      refresh();
      alert(`Đã khôi phục ${TYPE_LABELS[entry.type]} thành công vào Database!`);
    } catch (err) {
      alert("Không thể khôi phục: " + (err.response?.data?.message || err.message));
    } finally {
      setBusyId(null);
    }
  }

  function handlePermanentDelete(trashId) {
    if (!confirm("Xóa vĩnh viễn mục này khỏi Thùng rác? Hành động không thể hoàn tác.")) return;
    trashService.remove(trashId);
    refresh();
  }

  function handleClearAll() {
    if (items.length === 0) return;
    if (!confirm(`Dọn sạch toàn bộ ${items.length} mục trong Thùng rác?`)) return;
    trashService.clearAll();
    refresh();
  }

  const filtered = filterType === "ALL" ? items : items.filter((i) => i.type === filterType);

  function renderSummary(entry) {
    const d = entry.data;
    if (entry.type === "product") {
      return `${d.name} — ${Number(d.price).toLocaleString("vi-VN")} đ (Tồn: ${d.quantity ?? 0})`;
    }
    if (entry.type === "category" || entry.type === "brand") {
      return `${d.name}${d.description ? ` — ${d.description}` : ""}`;
    }
    return `Đơn #${d.id} • ${d.customerName} — ${Number(d.totalAmount || 0).toLocaleString("vi-VN")} đ`;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Thùng rác (Recycle Bin)</h2>
          <p className="page-subtitle">
            Lưu tạm các mục vừa xóa để khôi phục lại vào Database hoặc xóa vĩnh viễn
          </p>
        </div>
        <button
          className="btn btn-danger btn-sm"
          disabled={items.length === 0}
          onClick={handleClearAll}
        >
          🗑️ Dọn sạch thùng rác ({items.length})
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-bar">
            {["ALL", "product", "category", "brand", "order"].map((t) => (
              <button
                key={t}
                className={filterType === t ? "filter-btn active" : "filter-btn"}
                onClick={() => setFilterType(t)}
              >
                {t === "ALL" ? `Tất cả (${items.length})` : TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Loại</th>
                <th>Thông tin mục đã xóa</th>
                <th>Thời gian xóa</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "32px 16px", color: "var(--text-muted)" }}>
                    Thùng rác đang trống. Khi bạn xóa Danh mục, Sản phẩm hoặc Đơn hàng, mục đó sẽ xuất hiện tại đây.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr key={entry.trashId}>
                    <td>
                      <span className="badge badge-pending">{TYPE_LABELS[entry.type]}</span>
                    </td>
                    <td><strong>{renderSummary(entry)}</strong></td>
                    <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                      {new Date(entry.deletedAt).toLocaleString("vi-VN")}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-emerald btn-sm"
                          disabled={busyId === entry.trashId}
                          onClick={() => handleRestore(entry)}
                        >
                          {busyId === entry.trashId ? "Đang khôi phục..." : "↩ Khôi phục"}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handlePermanentDelete(entry.trashId)}
                        >
                          Xóa vĩnh viễn
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
