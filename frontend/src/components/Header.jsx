import { Link, useLocation } from "react-router-dom";

export default function Header({ cartCount = 0 }) {
  const location = useLocation();
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand">
          🏪 VngCite Mart
        </Link>
        <nav className="nav-links">
          <Link to="/" className={location.pathname === "/" ? "active" : ""}>
            Trang chủ
          </Link>
          <Link to="/products" className={location.pathname.startsWith("/products") ? "active" : ""}>
            Sản phẩm
          </Link>
          <Link to="/cart" className={location.pathname === "/cart" ? "active" : ""}>
            🛒 Giỏ hàng ({cartCount})
          </Link>
          <Link to="/admin" className="admin-link">
            Quản trị (Admin)
          </Link>
        </nav>
      </div>
    </header>
  );
}
