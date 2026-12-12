import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";

export default function DashboardPage() {
  const [stats, setStats] = useState({ categories: 0, products: 0, orders: 0, revenue: 0 });

  useEffect(() => {
    Promise.all([
      categoryService.getAll().catch(() => []),
      productService.getAll().catch(() => []),
      orderService.getAll().catch(() => []),
    ]).then(([cats, prods, ords]) => {
      const revenue = ords
        .filter((o) => o.status !== "CANCELLED")
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      setStats({
        categories: cats.length,
        products: prods.length,
        orders: ords.length,
        revenue,
      });
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Tổng quan hệ thống</h2>
          <p className="page-subtitle">Dữ liệu thời gian thực từ Product Service (8081) &amp; Order Service (8082)</p>
        </div>
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <p className="stat-label">Danh mục ngành hàng</p>
          <p className="stat-num">{stats.categories}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Sản phẩm trên kệ</p>
          <p className="stat-num">{stats.products}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Tổng số đơn hàng</p>
          <p className="stat-num">{stats.orders}</p>
        </div>
        <div className="feature-card">
          <p className="stat-label">Doanh thu (trừ đơn hủy)</p>
          <p className="stat-num" style={{ fontSize: 24 }}>
            {stats.revenue.toLocaleString("vi-VN")} đ
          </p>
        </div>
      </div>
    </div>
  );
}
