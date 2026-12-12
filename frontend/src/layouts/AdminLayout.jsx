import { Link, Outlet, useLocation } from "react-router-dom";
import { getCurrentUser } from "../services/authService";

export default function AdminLayout() {
  const location = useLocation();
  const currentUser = getCurrentUser();

  return (
    <div className="admin-wrapper">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-mark" style={{ background: "#ffffff", color: "#09090b" }}>V</span>
          <span>VngCite Admin</span>
        </div>

        <div className="admin-user-box">
          <div className="admin-user-name">{currentUser.fullName}</div>
          <div className="admin-user-role">Role: {currentUser.role} • Mock Auth</div>
        </div>

        <nav className="admin-nav">
          <Link to="/admin" className={location.pathname === "/admin" ? "active" : ""}>
            <span>📊</span> Tổng quan
          </Link>
          <Link to="/admin/categories" className={location.pathname === "/admin/categories" ? "active" : ""}>
            <span>🗂️</span> Danh mục
          </Link>
          <Link to="/admin/products" className={location.pathname === "/admin/products" ? "active" : ""}>
            <span>📦</span> Sản phẩm
          </Link>
          <Link to="/admin/inventory" className={location.pathname === "/admin/inventory" ? "active" : ""}>
            <span>🏭</span> Kho hàng
          </Link>
          <Link to="/admin/orders" className={location.pathname === "/admin/orders" ? "active" : ""}>
            <span>🛒</span> Đơn hàng
          </Link>
          <Link to="/admin/customers" className={location.pathname === "/admin/customers" ? "active" : ""}>
            <span>👥</span> Khách hàng
          </Link>
          <Link to="/admin/reports" className={location.pathname === "/admin/reports" ? "active" : ""}>
            <span>📈</span> Báo cáo doanh thu
          </Link>
          <Link to="/admin/system" className={location.pathname === "/admin/system" ? "active" : ""}>
            <span>⚙️</span> Hệ thống &amp; RabbitMQ
          </Link>
          <Link to="/admin/trash" className={location.pathname === "/admin/trash" ? "active" : ""}>
            <span>🗑️</span> Thùng rác
          </Link>
          <hr className="admin-divider" />
          <Link to="/">
            <span>←</span> Về trang Cửa hàng
          </Link>
        </nav>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
