import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./ReceptionistDashboard.css";

export default function ReceptionistLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? " active" : "";

  const getHeaderTitle = () => {
    switch (location.pathname) {
      case "/receptionist/appointments": return "Manage Appointments";
      case "/receptionist/barbers": return "Barbers & Staff";
      case "/receptionist/customers": return "Customer Directory";
      default: return "Reception Overview";
    }
  };

  return (
    <div className="receptionist-layout">
      {/* Sidebar */}
      <aside className="receptionist-sidebar">
        <div className="receptionist-sidebar-logo">
          <span>🛎️</span> ReceptionPanel
        </div>
        <nav className="receptionist-nav-links">
          <Link to="/receptionist/dashboard" className={`receptionist-nav-item${isActive("/receptionist/dashboard") || isActive("/receptionist")}`}>
            <span>📊</span> Dashboard
          </Link>
          <Link to="/receptionist/appointments" className={`receptionist-nav-item${isActive("/receptionist/appointments")}`}>
            <span>📅</span> Appointments
          </Link>
          <Link to="/receptionist/barbers" className={`receptionist-nav-item${isActive("/receptionist/barbers")}`}>
            <span>💈</span> Barbers
          </Link>
          <Link to="/receptionist/customers" className={`receptionist-nav-item${isActive("/receptionist/customers")}`}>
            <span>👥</span> Customers
          </Link>
        </nav>
      </aside>

      {/* Main Body */}
      <main className="receptionist-main">
        {/* Header Section */}
        <header className="receptionist-header">
          <div>
            <h1>{getHeaderTitle()}</h1>
            <p>Welcome back, <strong>{user?.name}</strong>. Managing front-desk bookings & reception.</p>
          </div>
          <div className="receptionist-header-right">
            <input type="text" placeholder="Search bookings..." className="receptionist-search" />
            <button className="logout-btn" onClick={logout}>Sign Out</button>
          </div>
        </header>

        {/* Content Section */}
        <section className="receptionist-content">
          <Outlet />
        </section>

        {/* Footer Section */}
        <footer className="receptionist-footer">
          <p>© {new Date().getFullYear()} Online Barber System. Reception Desk.</p>
        </footer>
      </main>
    </div>
  );
}
