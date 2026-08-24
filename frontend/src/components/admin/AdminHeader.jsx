function AdminHeader({ title }) {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  return (
    <header className="admin-header">
      <div>
        <p>THE MONARCH COLLECTION</p>
        <h1>{title}</h1>
      </div>

      <div className="admin-user">
        <span>
          {user?.name || "Administrator"}
        </span>

        <small>Administrator</small>
      </div>
    </header>
  );
}

export default AdminHeader;