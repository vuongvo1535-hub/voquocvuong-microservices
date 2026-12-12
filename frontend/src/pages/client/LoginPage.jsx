import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { login, MOCK_ACCOUNTS } from "../../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState(location.state?.reason || "");

  function doLogin(u, p) {
    setError("");
    const result = login(u, p);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    const target =
      result.user.role === "Admin"
        ? location.state?.from || "/admin"
        : "/";
    navigate(target, { replace: true });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }
    doLogin(username, password);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-mark auth-logo">V</div>
          <h1>Đăng nhập VngCite Mart</h1>
          <p className="page-subtitle">
            Hệ thống xác thực giả lập (Mock Authentication • Giai đoạn 1)
          </p>
        </div>

        {error && <div className="error-banner" style={{ marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-username">Tên đăng nhập</label>
            <input
              id="login-username"
              type="text"
              placeholder="Nhập tên đăng nhập (vd: admin)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Mật khẩu</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                placeholder="Nhập mật khẩu (vd: 123456)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-pass-btn"
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full auth-submit">
            Đăng nhập ngay
          </button>
        </form>

        <div className="demo-accounts">
          <div className="demo-title">Tài khoản kiểm thử nhanh (1 chạm)</div>
          <div className="demo-grid">
            {MOCK_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                className="demo-acc-btn"
                onClick={() => doLogin(acc.username, acc.password)}
              >
                <div className="demo-acc-role">
                  {acc.role === "Admin" ? "🛡️ Quản trị viên" : "🛒 Khách hàng"}
                </div>
                <div className="demo-acc-cred">
                  <code>{acc.username}</code> / <code>{acc.password}</code>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="auth-footer">
          <Link to="/">← Quay lại trang cửa hàng</Link>
        </div>
      </div>
    </div>
  );
}
