import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";
import { getCurrentUser } from "../../services/authService";
import { trashService } from "../../services/trashService";

export default function DashboardPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [trashCount, setTrashCount] = useState(0);
  const currentUser = getCurrentUser();

  useEffect(() => {
    setTrashCount(trashService.getAll().length);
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
  const completedRevenue = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const totalStock = products.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
  const totalOrders = orders.length || 1;
  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;
  const cancelledCount = orders.filter((o) => o.status === "CANCELLED").length;
  const completionRate = Math.round((completedCount / totalOrders) * 100);

  const recentOrders = [...orders].sort((a, b) => b.id - a.id).slice(0, 6);
  const chartOrders = [...recentOrders].reverse();
  const maxOrderVal = Math.max(...chartOrders.map((o) => Number(o.totalAmount || 0)), 1);

  const categoryBreakdown = categories.map((c) => {
    const count = products.filter((p) => p.categoryId === c.id).length;
    return { ...c, count };
  });
  const maxCatCount = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  const lowStockProducts = products
    .filter((p) => (p.quantity ?? 0) < 60)
    .sort((a, b) => a.quantity - b.quantity);

  return (
    <div>
      {/* Welcome Banner */}
      <div className="dash-welcome">
        <div>
          <div className="dash-welcome-badge">
            <span className="status-dot" /> Microservices Online • Product (8081) &amp; Order (8082)
          </div>
          <h2>Xin chào, {currentUser.fullName}</h2>
          <p className="page-subtitle">
            Tổng quan hoạt động kinh doanh, tồn kho và giao tiếp RabbitMQ tại VngCite Mart
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/admin/products" className="btn btn-primary btn-sm">
            + Thêm sản phẩm
          </Link>
          <Link to="/admin/inventory" className="btn btn-outline btn-sm">
            🏭 Nhập kho
          </Link>
          <Link to="/admin/trash" className="btn btn-outline btn-sm">
            🗑️ Thùng rác ({trashCount})
          </Link>
        </div>
      </div>

      {/* 4 Rich KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="stat-label">Doanh thu (trừ đơn hủy)</span>
            <span className="kpi-icon emerald">₫</span>
          </div>
          <p className="stat-num">{revenue.toLocaleString("vi-VN")} đ</p>
          <span className="kpi-sub">Đã hoàn tất: {completedRevenue.toLocaleString("vi-VN")} đ</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="stat-label">Tổng số đơn hàng</span>
            <span className="kpi-icon blue">🛒</span>
          </div>
          <p className="stat-num">{orders.length}</p>
          <span className="kpi-sub">{pendingCount} đang chờ • Tỷ lệ hoàn tất {completionRate}%</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="stat-label">Sản phẩm &amp; Tồn kho</span>
            <span className="kpi-icon amber">📦</span>
          </div>
          <p className="stat-num">{products.length}</p>
          <span className="kpi-sub">Tổng {totalStock} đơn vị hàng trên kệ</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="stat-label">Danh mục &amp; Thùng rác</span>
            <span className="kpi-icon slate">🗂️</span>
          </div>
          <p className="stat-num">{categories.length}</p>
          <span className="kpi-sub">{trashCount} mục đang nằm trong thùng rác</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header-row" style={{ marginBottom: 18 }}>
            <div>
              <h3 className="card-title" style={{ margin: 0 }}>Biểu đồ giá trị đơn hàng gần đây</h3>
              <p className="page-subtitle">So sánh giá trị {chartOrders.length} đơn hàng mới nhất (VNĐ)</p>
            </div>
            <Link to="/admin/reports" className="link-muted">Báo cáo →</Link>
          </div>
          {chartOrders.length === 0 ? (
            <p className="empty-text">Chưa có dữ liệu đơn hàng.</p>
          ) : (
            <div className="bar-chart">
              {chartOrders.map((o) => {
                const pct = Math.max(12, Math.round((Number(o.totalAmount || 0) / maxOrderVal) * 100));
                const tone =
                  o.status === "COMPLETED" ? "emerald" : o.status === "CANCELLED" ? "rose" : "blue";
                return (
                  <div key={o.id} className="bar-col">
                    <span className="bar-val">{Math.round(Number(o.totalAmount || 0) / 1000)}k</span>
                    <div className="bar-track">
                      <div className={`bar-fill ${tone}`} style={{ height: `${pct}%` }} />
                    </div>
                    <span className="bar-label">#{o.id}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header-row" style={{ marginBottom: 14 }}>
            <h3 className="card-title" style={{ margin: 0 }}>Phân bố sản phẩm theo Danh mục</h3>
            <Link to="/admin/categories" className="link-muted">Quản lý →</Link>
          </div>
          <div className="progress-stack">
            {categoryBreakdown.map((c) => (
              <div key={c.id}>
                <div className="progress-row">
                  <span>{c.name}</span>
                  <strong>{c.count} SP</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill blue"
                    style={{ width: `${(c.count / maxCatCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "18px 0 14px" }} />
          <h4 style={{ margin: "0 0 10px", fontSize: 13.5, fontWeight: 700 }}>Trạng thái đơn hàng</h4>
          <div className="status-pills-row">
            <span className="badge badge-completed">Hoàn tất: {completedCount}</span>
            <span className="badge badge-pending">Đang chờ: {pendingCount}</span>
            <span className="badge badge-cancelled">Đã hủy: {cancelledCount}</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Low Stock & Quick Links */}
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

        <div className="card">
          <div className="card-header-row">
            <h3 className="card-title" style={{ margin: 0 }}>Cảnh báo tồn kho (&lt; 60)</h3>
            <Link to="/admin/inventory" className="link-muted">Nhập kho →</Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="page-subtitle" style={{ marginTop: 12 }}>Tất cả sản phẩm đều còn đủ hàng trên kệ.</p>
          ) : (
            <div style={{ marginTop: 12 }}>
              {lowStockProducts.map((p) => (
                <div key={p.id} className="cart-item">
                  <div>
                    <div className="cart-item-name">{p.name}</div>
                    <div className="cart-item-price">{p.categoryName || "Tiện lợi"}</div>
                  </div>
                  <span className="badge badge-pending">Còn {p.quantity}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
