import { Link, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../services/authService";

export default function Header({ cartCount = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">V</span>
          <span>VngCite Mart</span>
        </Link>
        <nav className="nav-links">
          <Link to="/" className={location.pathname === "/" ? "active" : ""}>
            Trang chủ
          </Link>
          <Link to="/products" className={location.pathname.startsWith("/products") ? "active" : ""}>
            Sản phẩm
          </Link>
          <Link to="/cart" className={location.pathname === "/cart" ? "active" : ""}>
            Giỏ hàng
            {cartCount > 0 && <span className="cart-pill">{cartCount}</span>}
          </Link>

          {currentUser?.role === "Admin" && (
            <Link to="/admin" className="admin-link">
              Quản trị
            </Link>
          )}

          {currentUser ? (
            <div className="header-user-actions">
              <span className="user-chip" title={currentUser.fullName}>
                👤 {currentUser.username}
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link to="/login" className="admin-link">
              Đăng nhập
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
