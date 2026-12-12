import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";

export default function AdminReportsPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    orderService.getAll().then(setOrders).catch(() => setOrders([]));
  }, []);

  const completedRevenue = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const pendingRevenue = orders
    .filter((o) => o.status === "PENDING")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const cancelledValue = orders
    .filter((o) => o.status === "CANCELLED")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  // Top selling products (excluding cancelled orders)
  const productMap = new Map();
  orders
    .filter((o) => o.status !== "CANCELLED")
    .forEach((o) => {
      (o.items || []).forEach((item) => {
        const key = item.productName || `SP #${item.productId}`;
        if (!productMap.has(key)) {
          productMap.set(key, { name: key, qty: 0, revenue: 0 });
        }
        const entry = productMap.get(key);
        entry.qty += Number(item.quantity || 0);
        entry.revenue += Number(item.price || 0) * Number(item.quantity || 0);
      });
    });
  const topProducts = Array.from(productMap.values()).sort((a, b) => b.qty - a.qty);

  function handleExportCsv() {
    const header = ["MaDon", "KhachHang", "Email", "TrangThai", "TongTien"];
    const rows = orders.map((o) => [
      o.id,
      `"${(o.customerName || "").replace(/"/g, '""')}"`,
      o.customerEmail || "",
      o.status,
      o.totalAmount,
    ]);
    const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vngcite_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Báo cáo &amp; Thống kê Doanh thu</h2>
          <p className="page-subtitle">Phân tích doanh thu và sản phẩm bán chạy tại VngCite Mart</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={handleExportCsv}>
          ⬇ Xuất báo cáo CSV
        </button>
      </div>

      <div className="features-grid" style={{ marginBottom: 24 }}>
        <div className="feature-card">
          <p className="stat-label">Doanh thu đã hoàn tất</p>
          <p className="stat-num" style={{ fontSize: 24, color: "var(--emerald)" }}>
            {completedRevenue.toLocaleString("vi-VN")} đ
          </p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Đang chờ xử lý (PENDING)</p>
          <p className="stat-num" style={{ fontSize: 24, color: "var(--amber)" }}>
            {pendingRevenue.toLocaleString("vi-VN")} đ
          </p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Giá trị đơn đã hủy</p>
          <p className="stat-num" style={{ fontSize: 24, color: "var(--rose)" }}>
            {cancelledValue.toLocaleString("vi-VN")} đ
          </p>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Top sản phẩm bán chạy</h3>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Tên sản phẩm</th>
                <th>Số lượng đã bán</th>
                <th>Doanh thu mang lại</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: "center", color: "var(--text-muted)" }}>Chưa có dữ liệu bán hàng</td></tr>
              ) : (
                topProducts.map((p, idx) => (
                  <tr key={p.name}>
                    <td><strong>#{idx + 1}</strong></td>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.qty}</td>
                    <td><strong>{p.revenue.toLocaleString("vi-VN")} đ</strong></td>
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
