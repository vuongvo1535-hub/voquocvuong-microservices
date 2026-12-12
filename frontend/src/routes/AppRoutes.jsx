import { Routes, Route } from "react-router-dom";
import ClientLayout from "../layouts/ClientLayout";
import AdminLayout from "../layouts/AdminLayout";
import HomePage from "../pages/client/HomePage";
import ProductListPage from "../pages/client/ProductListPage";
import ProductDetailPage from "../pages/client/ProductDetailPage";
import CartPage from "../pages/client/CartPage";
import OrderSuccessPage from "../pages/client/OrderSuccessPage";
import LoginPage from "../pages/client/LoginPage";
import DashboardPage from "../pages/admin/DashboardPage";
import AdminCategoriesPage from "../pages/admin/AdminCategoriesPage";
import AdminBrandsPage from "../pages/admin/AdminBrandsPage";
import AdminProductsPage from "../pages/admin/AdminProductsPage";
import AdminInventoryPage from "../pages/admin/AdminInventoryPage";
import AdminOrdersPage from "../pages/admin/AdminOrdersPage";
import AdminCustomersPage from "../pages/admin/AdminCustomersPage";
import AdminReportsPage from "../pages/admin/AdminReportsPage";
import AdminSystemPage from "../pages/admin/AdminSystemPage";
import AdminTrashPage from "../pages/admin/AdminTrashPage";

export default function AppRoutes({ cart, setCart }) {
  function handleAddToCart(product, qty) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
  }

  return (
    <Routes>
      <Route element={<ClientLayout cartCount={cart.length} />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage cart={cart} setCart={setCart} />} />
        <Route path="/products/:id" element={<ProductDetailPage onAddToCart={handleAddToCart} />} />
        <Route path="/cart" element={<CartPage cart={cart} setCart={setCart} />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="brands" element={<AdminBrandsPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="system" element={<AdminSystemPage />} />
        <Route path="trash" element={<AdminTrashPage />} />
      </Route>
    </Routes>
  );
}
