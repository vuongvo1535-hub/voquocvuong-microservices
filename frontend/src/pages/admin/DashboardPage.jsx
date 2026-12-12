import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";

export default function DashboardPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([
      categoryService.getAll().catch(() => []),
      productService.getAll().catch(() => []),
      orderService.getAll().catch(() => []),
    ]).then(([cats, prods, ords]) => {
      setCategories(cats);
      setProducts(prods);
      setOrders(ords);
    });
  }, []);

  const revenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const totalOrders = orders.length || 1;
  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;
  const cancelledCount = orders.filter((o) => o.status === "CANCELLED").length;

  const recentOrders = [...orders].sort((a, b) => b.id - a.id).slice(0, 5);
  const lowStockProducts = products.filter((p) => (p.quantity ?? 0) < 60).sort((a, b) => a.quantity - b.quantity);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Tổng quan hệ thống</h2>
          <p className="page-subtitle">Dữ liệu thời gian thực từ Product Service (8081) &amp; Order Service (8082)</p>
        </div>
        <Link to="/admin/reports" className="btn btn-outline btn-sm">
          Xem báo cáo chi tiết ➔
        </Link>
      </div>

      <div className="features-grid" style={{ marginBottom: 24 }}>
        <div className="feature-card">
          <p className="stat-label">Danh mục ngành hàng</p>
          <p className="stat-num">{categories.length}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Sản phẩm trên kệ</p>
          <p className="stat-num">{products.length}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Tổng số đơn hàng</p>
          <p className="stat-num">{orders.length}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Doanh thu (trừ đơn hủy)</p>
          <p className="stat-num" style={{ fontSize: 24 }}>
            {revenue.toLocaleString("vi-VN")} đ
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header-row">
            <h3 className="card-title" style={{ margin: 0 }}>Đơn hàng gần đây</h3>
            <Link to="/admin/orders" className="link-muted">Xem tất cả →</Link>
          </div>
          <div className="table-wrap" style={{ marginTop: 14 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr><td colSpan="4" style={{ textAlign: "center", color: "var(--text-muted)" }}>Chưa có đơn hàng</td></tr>
                ) : (
                  recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>#{o.id}</strong></td>
                      <td>{o.customerName}</td>
                      <td><strong>{Number(o.totalAmount).toLocaleString("vi-VN")} đ</strong></td>
                      <td><span className={`badge badge-${o.status?.toLowerCase()}`}>{o.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            <h3 className="card-title">Tỷ lệ trạng thái đơn hàng</h3>
            <div className="progress-stack">
              <div className="progress-row">
                <span>Hoàn tất (COMPLETED)</span>
                <strong>{completedCount}</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill emerald" style={{ width: `${(completedCount / totalOrders) * 100}%` }} />
              </div>

              <div className="progress-row">
                <span>Đang chờ (PENDING)</span>
                <strong>{pendingCount}</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill amber" style={{ width: `${(pendingCount / totalOrders) * 100}%` }} />
              </div>

              <div className="progress-row">
                <span>Đã hủy (CANCELLED)</span>
                <strong>{cancelledCount}</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill rose" style={{ width: `${(cancelledCount / totalOrders) * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header-row">
              <h3 className="card-title" style={{ margin: 0 }}>Cần chú ý tồn kho (&lt; 60)</h3>
              <Link to="/admin/inventory" className="link-muted">Nhập kho →</Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="page-subtitle" style={{ marginTop: 12 }}>Tất cả sản phẩm đều còn đủ hàng trên kệ.</p>
            ) : (
              <div style={{ marginTop: 12 }}>
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="cart-item">
                    <span className="cart-item-name">{p.name}</span>
                    <span className="badge badge-pending">Còn {p.quantity}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
