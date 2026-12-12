import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { trashService } from "../../services/trashService";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await orderService.getAll();
    setOrders(data);
  }

  async function handleUpdateStatus(id, status) {
    await orderService.updateStatus(id, status);
    load();
  }

  async function handleCancel(id) {
    if (!confirm(`Hủy đơn hàng #${id} và hoàn tồn kho?`)) return;
    try {
      await orderService.cancelOrder(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Không thể hủy đơn hàng!");
    }
  }

  async function handleDelete(o) {
    if (!confirm(`Chuyển đơn hàng #${o.id} vào Thùng rác?`)) return;
    await orderService.delete(o.id);
    trashService.add("order", o);
    load();
  }

  const filteredOrders =
    statusFilter === "ALL" ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Quản lý Đơn hàng</h2>
          <p className="page-subtitle">Order Service • Hiển thị {filteredOrders.length} / {orders.length} đơn hàng</p>
        </div>
        <div className="filter-bar">
          {["ALL", "PENDING", "COMPLETED", "CANCELLED"].map((st) => (
            <button
              key={st}
              className={statusFilter === st ? "filter-btn active" : "filter-btn"}
              onClick={() => setStatusFilter(st)}
            >
              {st === "ALL" ? "Tất cả" : st}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-wrap" style={{ border: "none" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Chi tiết món</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>
                    <strong>{o.customerName}</strong>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{o.customerEmail}</div>
                  </td>
                  <td><strong>{Number(o.totalAmount).toLocaleString("vi-VN")} đ</strong></td>
                  <td>
                    <span className={`badge badge-${o.status?.toLowerCase()}`}>{o.status}</span>
                  </td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                    {o.items?.map((i) => (
                      <div key={i.id}>{i.productName} × {i.quantity}</div>
                    ))}
                  </td>
                  <td>
                    <div className="actions-cell">
                      {o.status !== "COMPLETED" && o.status !== "CANCELLED" && (
                        <>
                          <button
                            className="btn btn-emerald btn-sm"
                            onClick={() => handleUpdateStatus(o.id, "COMPLETED")}
                          >
                            Hoàn tất
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleCancel(o.id)}
                          >
                            Hủy đơn
                          </button>
                        </>
                      )}
                      {o.status !== "COMPLETED" && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(o)}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
