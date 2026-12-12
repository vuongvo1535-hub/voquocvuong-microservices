const STORAGE_KEY = "vngcite_auth_user";

export const MOCK_ACCOUNTS = [
  {
    id: 1,
    username: "admin",
    password: "123456",
    fullName: "Võ Quốc Vương (Admin)",
    email: "admin@vngcite.vn",
    role: "Admin",
  },
  {
    id: 2,
    username: "user",
    password: "123456",
    fullName: "Khách hàng VngCite",
    email: "khachhang@vngcite.vn",
    role: "Customer",
  },
];

export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const isAuthenticated = () => Boolean(getCurrentUser());

export const isAdmin = () => getCurrentUser()?.role === "Admin";

export const login = (username, password) => {
  const cleanUser = (username || "").trim().toLowerCase();
  const cleanPass = (password || "").trim();

  const found = MOCK_ACCOUNTS.find(
    (acc) => acc.username.toLowerCase() === cleanUser && acc.password === cleanPass
  );

  if (!found) {
    return {
      ok: false,
      message: "Sai tên đăng nhập hoặc mật khẩu! (Thử admin / 123456 hoặc user / 123456)",
    };
  }

  const sessionUser = {
    id: found.id,
    username: found.username,
    fullName: found.fullName,
    email: found.email,
    role: found.role,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
};

export const logout = () => {
  localStorage.removeItem(STORAGE_KEY);
};
