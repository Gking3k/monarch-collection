import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";

const API_URL =
  "http://localhost:5000/api";

function AdminSettings() {
  const token =
    localStorage.getItem("token");

  const [form, setForm] = useState({
    storeName: "",
    deliveryFee: "",
    deliveryEstimate: "",
    pickupLocation: "",
    pickupHours: "",
  });

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const response =
        await fetch(
          `${API_URL}/settings`
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message
        );
      }

      setForm({
        storeName:
          data.store_name || "",

        deliveryFee:
          data.delivery_fee || 0,

        deliveryEstimate:
          data.delivery_estimate || "",

        pickupLocation:
          data.pickup_location || "",

        pickupHours:
          data.pickup_hours || "",
      });
    } catch (error) {
      console.error(error);

      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response =
        await fetch(
          `${API_URL}/settings`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },
            body: JSON.stringify(form),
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
        "Store settings updated successfully."
      );
    } catch (error) {
      console.error(error);

      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />

        <main className="admin-main">
          <AdminHeader title="Store Settings" />

          <p>
            Loading settings...
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader title="Store Settings" />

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

        <section className="admin-form-card">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">
                BUSINESS SETTINGS
              </p>

              <h2>
                Store Configuration
              </h2>
            </div>
          </div>

          <form
            className="admin-product-form"
            onSubmit={handleSubmit}
          >
            <div className="admin-form-grid">
              <label>
                Store Name

                <input
                  name="storeName"
                  value={form.storeName}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <div className="admin-form-subsection">
              <h3>Delivery</h3>

              <div className="admin-form-grid">
                <label>
                  Delivery Fee

                  <input
                    name="deliveryFee"
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      form.deliveryFee
                    }
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Estimated Delivery

                  <input
                    name="deliveryEstimate"
                    placeholder="2–4 business days"
                    value={
                      form.deliveryEstimate
                    }
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>
            </div>

            <div className="admin-form-subsection">
              <h3>Pickup</h3>

              <div className="admin-form-grid">
                <label className="full-width">
                  Pickup Location

                  <textarea
                    name="pickupLocation"
                    rows="3"
                    value={
                      form.pickupLocation
                    }
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="full-width">
                  Pickup Hours

                  <input
                    name="pickupHours"
                    placeholder="Monday–Saturday, 10:00 AM–5:00 PM"
                    value={
                      form.pickupHours
                    }
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>
            </div>

            <button
              className="admin-button primary"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save Settings"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default AdminSettings;