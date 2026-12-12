import { Link, useLocation } from "react-router-dom";
import { getCurrentUser } from "../services/authService";

export default function Header({ cartCount = 0 }) {
  const location = useLocation();
  const currentUser = getCurrentUser();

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
          <Link to="/admin" className="admin-link">
            Quản trị ({currentUser.username})
          </Link>
        </nav>
      </div>
    </header>
  );
}
