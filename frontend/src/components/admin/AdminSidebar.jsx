import { NavLink, useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/admin/login");
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        THE MONARCH
        <span>ADMIN</span>
      </div>

      <nav>
        <NavLink to="/admin">
          Dashboard
        </NavLink>

        <NavLink to="/admin/products">
          Products
        </NavLink>

        <NavLink to="/admin/categories">
          Categories
        </NavLink>

        <NavLink to="/admin/orders">
          Orders
        </NavLink>

        <NavLink to="/admin/customers">
          Customers
        </NavLink>

        <NavLink to="/admin/settings">
          Store Settings
        </NavLink>
      </nav>

      <button
        className="admin-logout"
        onClick={logout}
      >
        Logout
      </button>
    </aside>
  );
}

export default AdminSidebar;