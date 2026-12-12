import { useState } from "react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, isAdmin, logout } from "../services/authService";

const MENU_GROUPS = [
  {
    key: "catalog",
    label: "Quản lý Hàng hóa",
    icon: "📦",
    items: [
      { to: "/admin/categories", icon: "🗂️", label: "Danh mục" },
      { to: "/admin/brands", icon: "✨", label: "Thương hiệu" },
      { to: "/admin/products", icon: "🏷️", label: "Sản phẩm" },
      { to: "/admin/inventory", icon: "🏭", label: "Kho hàng" },
    ],
  },
  {
    key: "sales",
    label: "Kinh doanh & Bán hàng",
    icon: "🛒",
    items: [
      { to: "/admin/orders", icon: "🧾", label: "Đơn hàng" },
      { to: "/admin/customers", icon: "👥", label: "Khách hàng" },
      { to: "/admin/reports", icon: "📈", label: "Báo cáo doanh thu" },
    ],
  },
  {
    key: "system",
    label: "Hệ thống & Tiện ích",
    icon: "⚙️",
    items: [
      { to: "/admin/system", icon: "🐇", label: "Microservices & RabbitMQ" },
      { to: "/admin/trash", icon: "🗑️", label: "Thùng rác" },
    ],
  },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const [openGroups, setOpenGroups] = useState({
    catalog: true,
    sales: true,
    system: true,
  });

  if (!isAdmin()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          reason: "Vui lòng đăng nhập bằng tài khoản Quản trị viên (admin / 123456) để vào trang Quản trị.",
        }}
      />
    );
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function toggleGroup(key) {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  }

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

          <div className="nav-groups">
            {MENU_GROUPS.map((group) => {
              const isOpen = openGroups[group.key];
              const hasActiveChild = group.items.some((item) => location.pathname === item.to);
              return (
                <div key={group.key} className="nav-group">
                  <button
                    type="button"
                    className={`nav-group-toggle ${hasActiveChild ? "has-active" : ""}`}
                    onClick={() => toggleGroup(group.key)}
                  >
                    <span className="nav-group-title">
                      <span>{group.icon}</span>
                      <span>{group.label}</span>
                    </span>
                    <span className="nav-chevron">{isOpen ? "▾" : "▸"}</span>
                  </button>
                  {isOpen && (
                    <div className="nav-group-children">
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={location.pathname === item.to ? "active" : ""}
                        >
                          <span>{item.icon}</span> {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <hr className="admin-divider" />
          <Link to="/">
            <span>←</span> Về trang Cửa hàng
          </Link>
          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            <span>🚪</span> Đăng xuất
          </button>
        </nav>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
