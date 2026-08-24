import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import API_URL from "../../config/apiConfig";

function AdminCustomers() {
  const token =
    localStorage.getItem("token");

  const [customers, setCustomers] =
    useState([]);

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function loadCustomers() {
      try {
        const response =
          await fetch(
            `${API_URL}/admin/customers`,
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

        setCustomers(data);
      } catch (error) {
        setError(error.message);
      }
    }

    loadCustomers();
  }, [token]);

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader title="Customers" />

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
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Joined</th>
                </tr>
              </thead>

              <tbody>
                {customers.map(
                  (customer) => (
                    <tr
                      key={customer.id}
                    >
                      <td>
                        <strong>
                          {customer.name}
                        </strong>
                      </td>

                      <td>
                        {customer.email}
                      </td>

                      <td>
                        {customer.order_count}
                      </td>

                      <td>
                        ₦
                        {Number(
                          customer.total_spent
                        ).toLocaleString()}
                      </td>

                      <td>
                        {new Date(
                          customer.created_at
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

export default AdminCustomers;