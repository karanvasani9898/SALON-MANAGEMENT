import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./BarberDashboard.css";

export default function BarberLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Helper to determine if link is active
  const isActive = (path) => location.pathname === path ? " active" : "";

  // Title dynamically changes based on path
  const getHeaderTitle = () => {
    switch (location.pathname) {
      case "/barber/appointments": return "My Appointments";
      case "/barber/earnings": return "Earnings & Commission";
      case "/barber/schedule": return "Today's Schedule";
      default: return "Barber Overview";
    }
  };

  return (
    <div className="barber-layout">
      {/* Sidebar Section */}
      <aside className="barber-sidebar">
        <div className="barber-sidebar-logo">
          <span>💈</span> BarberPanel
        </div>
        <nav className="barber-nav-links">
          <Link to="/barber/dashboard" className={`barber-nav-item${isActive("/barber/dashboard") || isActive("/barber")}`}>
            <span>📊</span> Dashboard
          </Link>
          <Link to="/barber/appointments" className={`barber-nav-item${isActive("/barber/appointments")}`}>
            <span>📅</span> My Appointments
          </Link>
          <Link to="/barber/earnings" className={`barber-nav-item${isActive("/barber/earnings")}`}>
            <span>💵</span> My Earnings
          </Link>
          <Link to="/barber/schedule" className={`barber-nav-item${isActive("/barber/schedule")}`}>
            <span>⏱️</span> Today's Schedule
          </Link>
        </nav>
      </aside>

      {/* Main Body */}
      <main className="barber-main">
        {/* Header Section */}
        <header className="barber-header">
          <div>
            <h1>{getHeaderTitle()}</h1>
            <p>Welcome back, <strong>{user?.name}</strong>. Here is your schedule and performance today.</p>
          </div>
          <div className="barber-header-right">
            <input type="text" placeholder="Search appointments..." className="barber-search" />
            <button className="logout-btn" onClick={logout}>Sign Out</button>
          </div>
        </header>

        {/* Content Section (Changes based on route) */}
        <section className="barber-content">
          <Outlet />
        </section>

        {/* Footer Section */}
        <footer className="barber-footer">
          <p>© {new Date().getFullYear()} Online Barber System. Designed for scale.</p>
        </footer>
      </main>
    </div>
  );
}
