import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../../config/apiConfig";

function AdminSetup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/auth/setup-admin`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to create administrator account."
        );
      }

      setSuccess(
        "Administrator account created successfully. Redirecting to login..."
      );

      // Give the client a moment to see the success message.
      setTimeout(() => {
        navigate("/admin/login");
      }, 1500);
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Unable to create administrator account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <form
        className="admin-login-form"
        onSubmit={handleSubmit}
      >
        <p className="eyebrow">
          THE MONARCH COLLECTION
        </p>

        <h1>
          Administrator Setup
        </h1>

        <p>
          Create the administrator account
          for this store.
        </p>

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-success">
            {success}
          </div>
        )}

        <label>
          Name

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Email

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Password

          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            required
          />
        </label>

        <label>
          Confirm Password

          <input
            type="password"
            name="confirmPassword"
            value={
              formData.confirmPassword
            }
            onChange={handleChange}
            minLength={8}
            required
          />
        </label>

        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Creating Account..."
            : "Create Administrator"}
        </button>
      </form>
    </main>
  );
}

export default AdminSetup;