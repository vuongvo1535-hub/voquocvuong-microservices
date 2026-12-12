import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    orderService.getAll().then((orders) => {
      const map = new Map();
      orders.forEach((o) => {
        const key = (o.customerEmail || o.customerName || "guest").toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            name: o.customerName || "Khách lẻ",
            email: o.customerEmail || "Chưa cung cấp",
            totalOrders: 0,
            completedOrders: 0,
            totalSpent: 0,
          });
        }
        const entry = map.get(key);
        entry.totalOrders += 1;
        if (o.status === "COMPLETED") entry.completedOrders += 1;
        if (o.status !== "CANCELLED") entry.totalSpent += Number(o.totalAmount || 0);
      });
      setCustomers(Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent));
    });
  }, []);

  const filtered = customers.filter((c) => {
    const k = keyword.trim().toLowerCase();
    if (!k) return true;
    return c.name.toLowerCase().includes(k) || c.email.toLowerCase().includes(k);
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Khách hàng</h2>
          <p className="page-subtitle">Tổng hợp tự động từ lịch sử đặt hàng của Order Service (8082)</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="page-subtitle" style={{ margin: 0 }}>
            Tổng cộng <strong>{filtered.length}</strong> khách hàng
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="Tìm theo tên hoặc email..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tên khách hàng</th>
                <th>Email</th>
                <th>Tổng số đơn</th>
                <th>Đơn hoàn tất</th>
                <th>Tổng chi tiêu</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: "center", color: "var(--text-muted)" }}>Không tìm thấy khách hàng</td></tr>
              ) : (
                filtered.map((c, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td><strong>{c.name}</strong></td>
                    <td style={{ color: "var(--text-secondary)" }}>{c.email}</td>
                    <td>{c.totalOrders}</td>
                    <td><span className="badge badge-completed">{c.completedOrders}</span></td>
                    <td><strong>{c.totalSpent.toLocaleString("vi-VN")} đ</strong></td>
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
