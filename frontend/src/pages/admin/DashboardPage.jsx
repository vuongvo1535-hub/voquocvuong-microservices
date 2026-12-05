import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";

export default function DashboardPage() {
  const [stats, setStats] = useState({ categories: 0, products: 0, orders: 0 });

  useEffect(() => {
    Promise.all([
      categoryService.getAll().catch(() => []),
      productService.getAll().catch(() => []),
      orderService.getAll().catch(() => []),
    ]).then(([cats, prods, ords]) => {
      setStats({
        categories: cats.length,
        products: prods.length,
        orders: ords.length,
      });
    });
  }, []);

  return (
    <div>
      <h2>📊 Tổng quan hệ thống VngCite Mart</h2>
      <div className="features-grid">
        <div className="feature-card">
          <h3>Danh mục</h3>
          <p className="stat-num">{stats.categories}</p>
        </div>
        <div className="feature-card">
          <h3>Sản phẩm</h3>
          <p className="stat-num">{stats.products}</p>
        </div>
        <div className="feature-card">
          <h3>Đơn hàng</h3>
          <p className="stat-num">{stats.orders}</p>
        </div>
      </div>
    </div>
  );
}
