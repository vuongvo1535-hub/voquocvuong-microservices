import { useEffect, useState } from "react";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";

export default function AdminSystemPage() {
  const [health, setHealth] = useState({
    product: { status: "CHECKING", ms: 0 },
    order: { status: "CHECKING", ms: 0 },
  });
  const [testProdId, setTestProdId] = useState("2");
  const [products, setProducts] = useState([]);
  const [restResult, setRestResult] = useState("");
  const [emailForm, setEmailForm] = useState({
    to: "vuong@vngcite.vn",
    subject: "Test RabbitMQ Email Queue",
    body: "Kiểm thử gửi message bất đồng bộ từ trang Admin",
  });
  const [mqResult, setMqResult] = useState("");

  useEffect(() => {
    checkHealth();
  }, []);

  async function checkHealth() {
    const check = async (fn) => {
      const start = performance.now();
      try {
        const data = await fn();
        return { status: "ONLINE", ms: Math.round(performance.now() - start), data };
      } catch {
        return { status: "OFFLINE", ms: 0, data: null };
      }
    };
    const [prod, ord] = await Promise.all([
      check(() => productService.getAll()),
      check(() => orderService.getAll()),
    ]);
    if (Array.isArray(prod.data) && prod.data.length > 0) {
      setProducts(prod.data);
      setTestProdId((prev) =>
        prod.data.some((p) => String(p.id) === String(prev)) ? prev : String(prod.data[0].id)
      );
    }
    setHealth({ product: prod, order: ord });
  }

  async function handleTestRestClient(e) {
    e.preventDefault();
    setRestResult("Đang gọi Order Service (8082) ➔ Product Service (8081)...");
    try {
      const data = await orderService.getProductFromProductService(testProdId);
      setRestResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setRestResult("Lỗi: " + (err.response?.data?.message || err.message));
    }
  }

  async function handleTestRabbitMQ(e) {
    e.preventDefault();
    setMqResult("Đang gửi message vào email.queue...");
    try {
      const res = await orderService.sendDemoEmail(emailForm);
      setMqResult(`✓ Thành công: "${res}" (Message đã vào email.queue trên RabbitMQ)`);
    } catch (err) {
      setMqResult("Lỗi: " + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Hệ thống Microservices &amp; RabbitMQ</h2>
          <p className="page-subtitle">Giám sát trạng thái các service và kiểm thử RestClient / RabbitMQ trực tiếp</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={checkHealth}>
          ↻ Kiểm tra lại
        </button>
      </div>

      <div className="features-grid" style={{ marginBottom: 24 }}>
        <div className="feature-card">
          <p className="stat-label">Product Service (Port 8081)</p>
          <span className={`badge ${health.product.status === "ONLINE" ? "badge-completed" : "badge-cancelled"}`}>
            {health.product.status} {health.product.ms > 0 ? `• ${health.product.ms}ms` : ""}
          </span>
        </div>
        <div className="feature-card">
          <p className="stat-label">Order Service (Port 8082)</p>
          <span className={`badge ${health.order.status === "ONLINE" ? "badge-completed" : "badge-cancelled"}`}>
            {health.order.status} {health.order.ms > 0 ? `• ${health.order.ms}ms` : ""}
          </span>
        </div>
        <div className="feature-card">
          <p className="stat-label">RabbitMQ Management UI</p>
          <a href="http://localhost:15672" target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
            Mở localhost:15672 ↗
          </a>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h3 className="card-title">Test giao tiếp đồng bộ (RestClient)</h3>
          <p className="page-subtitle" style={{ marginBottom: 14 }}>
            Gọi <code>GET /api/orders/product/{testProdId}</code> (8082 ➔ 8081)
          </p>
          <form onSubmit={handleTestRestClient} className="admin-form">
            {products.length > 0 ? (
              <select
                value={testProdId}
                onChange={(e) => setTestProdId(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} – {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min="1"
                value={testProdId}
                onChange={(e) => setTestProdId(e.target.value)}
                placeholder="ID sản phẩm"
              />
            )}
            <button type="submit" className="btn btn-primary">Gửi Request</button>
          </form>
          {restResult && <pre className="code-output">{restResult}</pre>}
        </div>

        <div className="card">
          <h3 className="card-title">Test gửi Message RabbitMQ (email.queue)</h3>
          <p className="page-subtitle" style={{ marginBottom: 14 }}>
            Gọi <code>POST /api/demo/order</code> gửi JSON vào RabbitMQ
          </p>
          <form onSubmit={handleTestRabbitMQ} className="admin-form">
            <input
              type="email"
              value={emailForm.to}
              onChange={(e) => setEmailForm({ ...emailForm, to: e.target.value })}
              placeholder="Email nhận"
            />
            <input
              type="text"
              value={emailForm.subject}
              onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
              placeholder="Tiêu đề"
            />
            <button type="submit" className="btn btn-emerald">Gửi Message</button>
          </form>
          {mqResult && <pre className="code-output">{mqResult}</pre>}
        </div>
      </div>
    </div>
  );
}
