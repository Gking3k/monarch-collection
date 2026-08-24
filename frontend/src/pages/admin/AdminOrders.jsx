import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import API_URL from "../../config/apiConfig";

function AdminOrders() {
  const token =
    localStorage.getItem("token");

  const [orders, setOrders] =
    useState([]);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const response =
        await fetch(
          `${API_URL}/admin/orders`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message
        );
      }

      setOrders(data);
    } catch (error) {
      setError(error.message);
    }
  }

  async function changeStatus(
    orderId,
    status
  ) {
    try {
      setError("");
      setMessage("");

      const response =
        await fetch(
          `${API_URL}/admin/orders/${orderId}/status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type":
                "application/json",
              Authorization:
                `Bearer ${token}`,
            },
            body: JSON.stringify({
              status,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message
        );
      }

      setMessage(
        "Order status updated."
      );

      loadOrders();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader title="Orders" />

        {message && (
          <div className="admin-success">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        <section className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map(
                  (order) => (
                    <tr
                      key={order.id}
                    >
                      <td>
                        <strong>
                          #{order.id}
                        </strong>
                      </td>

                      <td>
                        <strong>
                          {order.full_name ||
                            "Guest"}
                        </strong>

                        <span className="table-secondary">
                          {order.customer_email}
                        </span>
                      </td>

                      <td>
                        ₦
                        {Number(
                          order.total_amount
                        ).toLocaleString()}
                      </td>

                      <td>
                        <span
                          className={
                            order.payment_status ===
                            "paid"
                              ? "status success"
                              : "status"
                          }
                        >
                          {
                            order.payment_status
                          }
                        </span>
                      </td>

                      <td>
                        <select
                          value={
                            order.status
                          }
                          onChange={(event) =>
                            changeStatus(
                              order.id,
                              event.target
                                .value
                            )
                          }
                        >
                          <option value="pending">
                            Pending
                          </option>

                          <option value="processing">
                            Processing
                          </option>

                          <option value="shipped">
                            Shipped
                          </option>

                          <option value="delivered">
                            Delivered
                          </option>

                          <option value="cancelled">
                            Cancelled
                          </option>
                        </select>
                      </td>

                      <td>
                        {new Date(
                          order.created_at
                        ).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminOrders;