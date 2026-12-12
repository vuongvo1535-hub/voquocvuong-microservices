import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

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

  async function handleDelete(id) {
    if (!confirm(`Xóa đơn hàng #${id}?`)) return;
    await orderService.delete(id);
    load();
  }

  return (
    <div className="card">
      <h2>🛒 Quản lý Đơn hàng (Order Service)</h2>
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
          {orders.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td><b>{o.customerName}</b><br /><small>{o.customerEmail}</small></td>
              <td className="product-price">{Number(o.totalAmount).toLocaleString("vi-VN")} đ</td>
              <td><span className={`badge badge-${o.status?.toLowerCase()}`}>{o.status}</span></td>
              <td>
                {o.items?.map((i) => (
                  <div key={i.id}>{i.productName} (x{i.quantity})</div>
                ))}
              </td>
              <td>
                {o.status !== "COMPLETED" && o.status !== "CANCELLED" && (
                  <>
                    <button className="btn-sm btn-success" onClick={() => handleUpdateStatus(o.id, "COMPLETED")}>
                      Hoàn tất
                    </button>{" "}
                    <button className="btn-sm btn-gray" onClick={() => handleCancel(o.id)}>
                      Hủy đơn
                    </button>{" "}
                  </>
                )}
                {o.status !== "COMPLETED" && (
                  <button className="btn-sm btn-danger" onClick={() => handleDelete(o.id)}>
                    Xóa
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
