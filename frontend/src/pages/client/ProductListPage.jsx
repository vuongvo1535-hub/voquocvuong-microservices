import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { orderService } from "../../services/orderService";
import ProductCard from "../../components/ProductCard";
import Cart from "../../components/Cart";

export default function ProductListPage({ cart, setCart }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prodData, catData] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
      ]);
      setProducts(prodData);
      setCategories(catData);
    } catch (err) {
      setError("Không thể tải dữ liệu từ Product Service (Port 8081).");
    }
  }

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

  function handleUpdateQty(id, newQty) {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity: newQty } : i))
      );
    }
  }

  function handleRemove(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleCreateOrder() {
    if (cart.length === 0) {
      alert("Vui lòng chọn sản phẩm!");
      return;
    }
    const orderData = {
      customerName: "Khách hàng VngCite",
      customerEmail: "client@vngcite.vn",
      items: cart.map((product) => ({
        productId: product.id,
        quantity: Number(product.quantity),
      })),
    };

    try {
      setLoading(true);
      const result = await orderService.create(orderData);
      setCart([]);
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      alert(err.response?.data?.message || "Không thể đặt hàng!");
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = selectedCat
    ? products.filter((p) => p.categoryId === selectedCat)
    : products;

  return (
    <div className="shop-layout">
      <div className="shop-products">
        <h2>Danh sách sản phẩm VngCite</h2>
        {error && <div className="error-banner">{error}</div>}
        <div className="filter-bar">
          <button
            className={selectedCat === null ? "filter-btn active" : "filter-btn"}
            onClick={() => setSelectedCat(null)}
          >
            Tất cả
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={selectedCat === c.id ? "filter-btn active" : "filter-btn"}
              onClick={() => setSelectedCat(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </div>

      <div className="shop-cart">
        <Cart
          items={cart}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemove}
          onCheckout={handleCreateOrder}
          loading={loading}
        />
      </div>
    </div>
  );
}
