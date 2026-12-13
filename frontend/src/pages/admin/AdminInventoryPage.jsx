import { useEffect, useState } from "react";
import { productService } from "../../services/productService";
import { stockReceiptService } from "../../services/stockReceiptService";
import { getCurrentUser } from "../../services/authService";

const SUPPLIER_PRESETS = [
  "Công ty TNHH Nước Giải Khát Coca-Cola VN",
  "Suntory PepsiCo Việt Nam",
  "Công ty Cổ phần Acecook Việt Nam",
  "Công ty TNHH Thực phẩm Orion Vina",
  "Kho tổng phân phối VngCite Mart",
];

function suggestImportPrice(sellPrice) {
  const n = Number(sellPrice || 0);
  if (n <= 0) return 5000;
  return Math.max(1000, Math.round((n * 0.75) / 500) * 500);
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [activeTab, setActiveTab] = useState("stock"); // 'stock' | 'history'
  const [filterLow, setFilterLow] = useState(false);
  const [keyword, setKeyword] = useState("");

  // Create Receipt Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [supplierName, setSupplierName] = useState(SUPPLIER_PRESETS[0]);
  const [note, setNote] = useState("");
  const [rows, setRows] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // View Receipt Detail Modal state
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    const [prods, recs] = await Promise.all([
      productService.getAll(),
      stockReceiptService.getAll().catch(() => []),
    ]);
    setProducts(prods);
    setReceipts(recs);
  }

  function openReceiptModal(preselectedProduct = null) {
    setFormError("");
    setNote("");
    if (preselectedProduct) {
      setSupplierName(
        preselectedProduct.brandName
          ? `Nhà phân phối ${preselectedProduct.brandName}`
          : SUPPLIER_PRESETS[0]
      );
      setRows([
        {
          productId: String(preselectedProduct.id),
          quantity: 20,
          importPrice: suggestImportPrice(preselectedProduct.price),
        },
      ]);
    } else {
      setSupplierName(SUPPLIER_PRESETS[0]);
      const first = products[0];
      setRows(
        first
          ? [
              {
                productId: String(first.id),
                quantity: 20,
                importPrice: suggestImportPrice(first.price),
              },
            ]
          : []
      );
    }
    setShowCreateModal(true);
  }

  function addReceiptRow() {
    const usedIds = new Set(rows.map((r) => r.productId));
    const nextProd = products.find((p) => !usedIds.has(String(p.id))) || products[0];
    if (!nextProd) return;
    setRows((prev) => [
      ...prev,
      {
        productId: String(nextProd.id),
        quantity: 10,
        importPrice: suggestImportPrice(nextProd.price),
      },
    ]);
  }

  function updateRow(idx, field, value) {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === "productId") {
          const prod = products.find((p) => String(p.id) === String(value));
          return {
            ...row,
            productId: value,
            importPrice: prod ? suggestImportPrice(prod.price) : row.importPrice,
          };
        }
        return { ...row, [field]: value };
      })
    );
  }

  function removeRow(idx) {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmitReceipt(e) {
    e.preventDefault();
    setFormError("");
    if (!supplierName.trim()) {
      setFormError("Vui lòng nhập tên nhà cung cấp!");
      return;
    }
    if (rows.length === 0) {
      setFormError("Phiếu nhập phải có ít nhất 1 sản phẩm!");
      return;
    }

    const payloadItems = rows.map((r) => ({
      productId: Number(r.productId),
      quantity: Number(r.quantity),
      importPrice: Number(r.importPrice),
    }));

    if (payloadItems.some((i) => !i.productId || i.quantity < 1 || i.importPrice <= 0)) {
      setFormError("Vui lòng kiểm tra lại sản phẩm, số lượng (>= 1) và giá nhập (> 0)!");
      return;
    }

    try {
      setSubmitting(true);
      const user = getCurrentUser();
      const created = await stockReceiptService.create({
        supplierName: supplierName.trim(),
        createdBy: user?.fullName || "Võ Quốc Vương (Admin)",
        note: note.trim(),
        items: payloadItems,
      });
      setShowCreateModal(false);
      setSuccessMsg(
        `Đã lập phiếu nhập kho ${created.receiptCode} (+${created.totalQuantity} sản phẩm, tổng vốn ${Number(created.totalCost).toLocaleString("vi-VN")} đ)!`
      );
      setTimeout(() => setSuccessMsg(""), 5000);
      await loadAll();
    } catch (err) {
      const data = err.response?.data;
      setFormError(
        data?.errors
          ? Object.values(data.errors).join(" | ")
          : data?.message || "Lỗi khi lập phiếu nhập kho!"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const totalStock = products.reduce((sum, p) => sum + (p.quantity ?? 0), 0);
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + Number(p.price || 0) * (p.quantity ?? 0),
    0
  );
  const lowCount = products.filter((p) => (p.quantity ?? 0) < 60).length;

  const modalTotalQty = rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
  const modalTotalCost = rows.reduce(
    (s, r) => s + (Number(r.quantity) || 0) * (Number(r.importPrice) || 0),
    0
  );

  const filtered = products.filter((p) => {
    const matchLow = filterLow ? (p.quantity ?? 0) < 60 : true;
    const kw = keyword.trim().toLowerCase();
    const matchKey = kw
      ? p.name.toLowerCase().includes(kw) ||
        (p.brandName || "").toLowerCase().includes(kw) ||
        (p.categoryName || "").toLowerCase().includes(kw)
      : true;
    return matchLow && matchKey;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Kho hàng & Nhập kho</h2>
          <p className="page-subtitle">
            Theo dõi tồn kho thực tế, lập Phiếu nhập kho từ Nhà cung cấp và lưu lịch sử trên Product Service (8081)
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => openReceiptModal(null)}>
          + Lập phiếu nhập kho
        </button>
      </div>

      {successMsg && <div className="detail-toast" style={{ marginBottom: 16 }}>✓ {successMsg}</div>}

      <div className="features-grid" style={{ marginBottom: 20 }}>
        <div className="feature-card">
          <p className="stat-label">Tổng số lượng tồn kho</p>
          <p className="stat-num">{totalStock.toLocaleString("vi-VN")}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Giá trị hàng tồn (giá bán)</p>
          <p className="stat-num" style={{ color: "var(--accent)", fontSize: 22 }}>
            {totalInventoryValue.toLocaleString("vi-VN")} đ
          </p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Mặt hàng sắp hết (&lt; 60)</p>
          <p className="stat-num" style={{ color: lowCount > 0 ? "var(--amber)" : "var(--emerald)" }}>
            {lowCount}
          </p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Phiếu nhập kho đã lập</p>
          <p className="stat-num">{receipts.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="inventory-tabs">
        <button
          className={activeTab === "stock" ? "inv-tab active" : "inv-tab"}
          onClick={() => setActiveTab("stock")}
        >
          📦 Tồn kho hiện tại ({products.length})
        </button>
        <button
          className={activeTab === "history" ? "inv-tab active" : "inv-tab"}
          onClick={() => setActiveTab("history")}
        >
          🧾 Lịch sử Phiếu nhập kho ({receipts.length})
        </button>
      </div>

      {activeTab === "stock" ? (
        <div className="card">
          <div className="toolbar">
            <div className="filter-bar">
              <button
                className={!filterLow ? "filter-btn active" : "filter-btn"}
                onClick={() => setFilterLow(false)}
              >
                Tất cả ({products.length})
              </button>
              <button
                className={filterLow ? "filter-btn active" : "filter-btn"}
                onClick={() => setFilterLow(true)}
              >
                Sắp hết hàng ({lowCount})
              </button>
            </div>
            <input
              type="text"
              className="search-input"
              placeholder="Tìm tên sản phẩm, thương hiệu, danh mục..."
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
                  <th>Thương hiệu</th>
                  <th>Danh mục</th>
                  <th>Giá bán</th>
                  <th>Tồn kho</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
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
                      <td>
                        <span className="badge badge-completed">{p.brandName || "Chưa gán"}</span>
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>{p.categoryName || "—"}</td>
                      <td>{Number(p.price).toLocaleString("vi-VN")} đ</td>
                      <td><strong>{qty}</strong></td>
                      <td>
                        <span className={`badge ${isLow ? "badge-pending" : "badge-completed"}`}>
                          {qty === 0 ? "Hết hàng" : isLow ? "Sắp hết" : "Đủ hàng"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => openReceiptModal(p)}
                        >
                          📥 Nhập hàng
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          {receipts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 16px", color: "var(--text-secondary)" }}>
              <p style={{ marginBottom: 12 }}>Chưa có phiếu nhập kho nào được lập.</p>
              <button className="btn btn-primary btn-sm" onClick={() => openReceiptModal(null)}>
                + Lập phiếu nhập kho đầu tiên
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Mã phiếu</th>
                    <th>Thời gian nhập</th>
                    <th>Nhà cung cấp</th>
                    <th>Người lập</th>
                    <th>Số mặt hàng</th>
                    <th>Tổng SL</th>
                    <th>Tổng tiền vốn</th>
                    <th>Chi tiết</th>
                  </tr>
                </thead>
                <tbody>
                  {receipts.map((rec) => (
                    <tr key={rec.id}>
                      <td><strong>{rec.receiptCode}</strong></td>
                      <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                        {rec.createdAt ? new Date(rec.createdAt).toLocaleString("vi-VN") : "—"}
                      </td>
                      <td>{rec.supplierName}</td>
                      <td>{rec.createdBy || "Admin"}</td>
                      <td>{rec.items?.length || 0} SP</td>
                      <td><strong>+{rec.totalQuantity}</strong></td>
                      <td>
                        <strong style={{ color: "var(--accent)" }}>
                          {Number(rec.totalCost).toLocaleString("vi-VN")} đ
                        </strong>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedReceipt(rec)}
                        >
                          Xem phiếu
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Lập Phiếu Nhập Kho */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0 }}>📥 Lập Phiếu Nhập Kho (Goods Receipt)</h3>
                <p className="page-subtitle" style={{ marginTop: 4 }}>
                  Hệ thống tự động lưu phiếu và cộng tồn kho vào Product Service (8081)
                </p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCreateModal(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="error-banner" style={{ marginTop: 12 }}>{formError}</div>}

            <form onSubmit={handleSubmitReceipt} style={{ marginTop: 16 }}>
              <div className="receipt-meta-grid">
                <div className="form-group">
                  <label>Nhà cung cấp *</label>
                  <input
                    type="text"
                    list="supplier-presets"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    placeholder="Chọn hoặc nhập tên nhà cung cấp..."
                    required
                  />
                  <datalist id="supplier-presets">
                    {SUPPLIER_PRESETS.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
                <div className="form-group">
                  <label>Số hóa đơn / Ghi chú lô hàng</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="VD: Hóa đơn #HD-2026-09, date 12/2027..."
                  />
                </div>
              </div>

              <div className="receipt-items-header">
                <strong>Danh sách hàng hóa nhập kho</strong>
                <button type="button" className="btn btn-outline btn-sm" onClick={addReceiptRow}>
                  + Thêm dòng sản phẩm
                </button>
              </div>

              <div className="table-wrap">
                <table className="admin-table receipt-edit-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th style={{ width: 95 }}>SL nhập</th>
                      <th style={{ width: 130 }}>Giá nhập (đ)</th>
                      <th style={{ width: 130 }}>Thành tiền</th>
                      <th style={{ width: 44 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => {
                      const lineTotal = (Number(row.quantity) || 0) * (Number(row.importPrice) || 0);
                      return (
                        <tr key={idx}>
                          <td>
                            <select
                              value={row.productId}
                              onChange={(e) => updateRow(idx, "productId", e.target.value)}
                            >
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (Tồn: {p.quantity})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              min="1"
                              value={row.quantity}
                              onChange={(e) => updateRow(idx, "quantity", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="500"
                              step="500"
                              value={row.importPrice}
                              onChange={(e) => updateRow(idx, "importPrice", e.target.value)}
                            />
                          </td>
                          <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                            {lineTotal.toLocaleString("vi-VN")} đ
                          </td>
                          <td>
                            {rows.length > 1 && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => removeRow(idx)}
                                title="Xóa dòng"
                              >
                                ✕
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="receipt-summary-bar">
                <div>
                  <span>Tổng số lượng nhập: </span>
                  <strong>+{modalTotalQty} sản phẩm</strong>
                </div>
                <div>
                  <span>Tổng tiền vốn: </span>
                  <strong style={{ color: "var(--accent)", fontSize: 18 }}>
                    {modalTotalCost.toLocaleString("vi-VN")} đ
                  </strong>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowCreateModal(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Đang lưu phiếu..." : "✅ Xác nhận nhập kho"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Xem Chi tiết Phiếu Nhập Kho */}
      {selectedReceipt && (
        <div className="modal-backdrop" onClick={() => setSelectedReceipt(null)}>
          <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="detail-brand-tag" style={{ marginBottom: 6, display: "inline-block" }}>
                  PHIẾU NHẬP KHO
                </span>
                <h3 style={{ margin: 0 }}>{selectedReceipt.receiptCode}</h3>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedReceipt(null)}>
                ✕
              </button>
            </div>

            <div className="detail-specs-grid" style={{ marginTop: 14 }}>
              <div className="spec-item">
                <span className="spec-label">Nhà cung cấp</span>
                <span className="spec-val">{selectedReceipt.supplierName}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Người lập phiếu</span>
                <span className="spec-val">{selectedReceipt.createdBy || "Admin"}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Thời gian nhập</span>
                <span className="spec-val">
                  {selectedReceipt.createdAt
                    ? new Date(selectedReceipt.createdAt).toLocaleString("vi-VN")
                    : "—"}
                </span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Ghi chú / Số hóa đơn</span>
                <span className="spec-val">{selectedReceipt.note || "Không có ghi chú"}</span>
              </div>
            </div>

            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Sản phẩm</th>
                    <th>SL nhập</th>
                    <th>Đơn giá nhập</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedReceipt.items || []).map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td>{idx + 1}</td>
                      <td><strong>{item.productName}</strong></td>
                      <td>+{item.quantity}</td>
                      <td>{Number(item.importPrice).toLocaleString("vi-VN")} đ</td>
                      <td><strong>{Number(item.lineTotal).toLocaleString("vi-VN")} đ</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="receipt-summary-bar">
              <div>
                <span>Tổng SL nhập: </span>
                <strong>+{selectedReceipt.totalQuantity}</strong>
              </div>
              <div>
                <span>Tổng tiền vốn: </span>
                <strong style={{ color: "var(--accent)", fontSize: 18 }}>
                  {Number(selectedReceipt.totalCost).toLocaleString("vi-VN")} đ
                </strong>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
                🖨️ In phiếu nhập
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => setSelectedReceipt(null)}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
