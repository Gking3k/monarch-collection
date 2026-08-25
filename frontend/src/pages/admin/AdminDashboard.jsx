import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import StatCard from "../../components/admin/StatCard";
import API_URL from "../../config/apiConfig";

function AdminDashboard() {
  const [stats, setStats] =
    useState(null);

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const token =
          localStorage.getItem("token");

        const response = await fetch(
          `${API_URL}/admin/stats`,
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

        setStats(data);
      } catch (error) {
        console.error(error);

        setError(
          error.message ||
            "Failed to load dashboard"
        );
      }
    }

    loadStats();
  }, []);

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader title="Dashboard" />

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {!stats ? (
          <p>Loading dashboard...</p>
        ) : (
          <div className="stats-grid">
            <StatCard
              label="Products"
              value={stats.products}
            />

            <StatCard
              label="Customers"
              value={stats.customers}
            />

            <StatCard
              label="Orders"
              value={stats.orders}
            />

            <StatCard
              label="Revenue"
              prefix="₦"
              value={stats.revenue.toLocaleString()}
            />

            <StatCard
              label="Pending Orders"
              value={stats.pendingOrders}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;