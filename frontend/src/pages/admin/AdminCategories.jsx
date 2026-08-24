import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import API_URL from "../../config/apiConfig";

function AdminCategories() {
  const token =
    localStorage.getItem("token");

  const [categories, setCategories] =
    useState([]);

  const [name, setName] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [editingId, setEditingId] =
    useState(null);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const response =
        await fetch(
          `${API_URL}/categories`
        );

      const data =
        await response.json();

      setCategories(data);
    } catch (error) {
      setError(
        "Failed to load categories"
      );
    }
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setError("");
      setMessage("");

      const url = editingId
        ? `${API_URL}/categories/${editingId}`
        : `${API_URL}/categories`;

      const method = editingId
        ? "PUT"
        : "POST";

      const response =
        await fetch(url, {
          method,
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            description,
          }),
        });

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message
        );
      }

      setMessage(
        editingId
          ? "Category updated successfully."
          : "Category created successfully."
      );

      resetForm();
      loadCategories();
    } catch (error) {
      setError(error.message);
    }
  }

  function startEditing(category) {
    setEditingId(category.id);
    setName(category.name);
    setDescription(
      category.description || ""
    );
  }

  async function handleDelete(id) {
    if (
      !window.confirm(
        "Delete this category?"
      )
    ) {
      return;
    }

    try {
      const response =
        await fetch(
          `${API_URL}/categories/${id}`,
          {
            method: "DELETE",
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

      setMessage(
        "Category deleted successfully."
      );

      loadCategories();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader title="Categories" />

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
          <p className="eyebrow">
            CATALOG
          </p>

          <h2>
            {editingId
              ? "Edit Category"
              : "Add Category"}
          </h2>

          <form
            className="admin-product-form"
            onSubmit={handleSubmit}
          >
            <label>
              Name
              <input
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Description
              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                rows="4"
              />
            </label>

            <div className="table-actions">
              <button
                className="admin-button primary"
                type="submit"
              >
                {editingId
                  ? "Save Changes"
                  : "Create Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="admin-button secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="admin-table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.map(
                (category) => (
                  <tr
                    key={category.id}
                  >
                    <td>
                      <strong>
                        {category.name}
                      </strong>
                    </td>

                    <td>
                      {category.description ||
                        "—"}
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          className="admin-button secondary"
                          onClick={() =>
                            startEditing(
                              category
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="admin-button danger"
                          onClick={() =>
                            handleDelete(
                              category.id
                            )
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

export default AdminCategories;