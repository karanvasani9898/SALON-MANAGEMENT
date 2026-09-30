import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./AdminDashboard.css"; // We keep using this CSS file

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Helper to determine if link is active
  const isActive = (path) => location.pathname === path ? " active" : "";

  // Title dynamically changes based on path
  const getHeaderTitle = () => {
    switch (location.pathname) {
      case "/admin/users": return "User Management";
      case "/admin/services": return "Services Management";
      case "/admin/products": return "Customer Store Products Management";
      case "/admin/appointments": return "Appointments";
      case "/admin/orders": return "Product Orders Management";
      case "/admin/inventory": return "Inventory & Stock Management";
      default: return "Dashboard Overview";
    }
  };

  return (
    <div className="admin-layout">
      {/* Sidebar Section */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <span>✂️</span> AdminPanel
        </div>
        <nav className="admin-nav-links">
          <Link to="/admin/dashboard" className={`admin-nav-item${isActive("/admin/dashboard")}`}>
            <span>📊</span> Dashboard
          </Link>
          <Link to="/admin/users" className={`admin-nav-item${isActive("/admin/users")}`}>
            <span>👥</span> User Management
          </Link>
          <Link to="/admin/services" className={`admin-nav-item${isActive("/admin/services")}`}>
            <span>⭐</span> Services
          </Link>
          <Link to="/admin/products" className={`admin-nav-item${isActive("/admin/products")}`}>
            <span>🧴</span> Store Products
          </Link>
          <Link to="/admin/appointments" className={`admin-nav-item${isActive("/admin/appointments")}`}>
            <span>📅</span> Appointments
          </Link>
          <Link to="/admin/orders" className={`admin-nav-item${isActive("/admin/orders")}`}>
            <span>🛍️</span> Product Orders
          </Link>
          <Link to="/admin/inventory" className={`admin-nav-item${isActive("/admin/inventory")}`}>
            <span>📦</span> Internal Inventory
          </Link>
        </nav>
      </aside>

      {/* Main Body */}
      <main className="admin-main">
        {/* Header Section */}
        <header className="admin-header">
          <div>
            <h1>{getHeaderTitle()}</h1>
            <p>Welcome back, <strong>{user?.name}</strong>. Here is what's happening today.</p>
          </div>
          <div className="admin-header-right">
            <input type="text" placeholder="Search data..." className="admin-search" />
            <button className="logout-btn" onClick={logout}>Sign Out</button>
          </div>
        </header>

        {/* Content Section (Changes based on route) */}
        <section className="admin-content">
          <Outlet />
        </section>

        {/* Footer Section */}
        <footer className="admin-footer">
          <p>© {new Date().getFullYear()} Online Barber System. Designed for scale.</p>
        </footer>
      </main>
    </div>
  );
}
