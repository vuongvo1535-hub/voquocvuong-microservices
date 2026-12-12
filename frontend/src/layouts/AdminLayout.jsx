import { Link, Outlet, useLocation } from "react-router-dom";
import { getCurrentUser } from "../services/authService";

export default function AdminLayout() {
  const location = useLocation();
  const currentUser = getCurrentUser();
  return (
    <div className="admin-wrapper">
      <aside className="admin-sidebar">
        <div className="admin-brand">🏪 VngCite Admin</div>
        <div style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "16px" }}>
          👤 {currentUser.fullName}
        </div>
        <nav className="admin-nav">
          <Link to="/admin" className={location.pathname === "/admin" ? "active" : ""}>
            📊 Tổng quan
          </Link>
          <Link to="/admin/categories" className={location.pathname === "/admin/categories" ? "active" : ""}>
            🗂️ Quản lý Danh mục
          </Link>
          <Link to="/admin/products" className={location.pathname === "/admin/products" ? "active" : ""}>
            📦 Quản lý Sản phẩm
          </Link>
          <Link to="/admin/orders" className={location.pathname === "/admin/orders" ? "active" : ""}>
            🛒 Quản lý Đơn hàng
          </Link>
          <hr />
          <Link to="/">⬅️ Về trang Khách hàng</Link>
        </nav>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
