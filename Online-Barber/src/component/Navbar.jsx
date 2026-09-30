import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const toggleMenu = () => setMenuOpen((prev) => !prev);
    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/login");
    };

    const getDashboardLink = () => {
        if (!user) return "/";
        const map = {
            Admin: "/admin/dashboard",
            Barber: "/barber/dashboard",
            Receptionist: "/receptionist/dashboard",
            Customer: "/customer/dashboard",
        };
        return map[user.role] || "/";
    };

    // Hide the global Navbar if the user is an internal staff member (Admin, Barber, Receptionist)
    // Customers and visitors (unauthenticated) will still see the Navbar.
    if (user && ["Admin", "Barber", "Receptionist"].includes(user.role)) {
        return null;
    }

    return (
        <nav className="navbar">
            {/* ── LOGO ── */}
            <Link to="/" className="nav-logo" onClick={closeMenu}>
                <span className="nav-logo-icon">✂️</span>
                <span className="nav-logo-text">Online<strong>Barber</strong></span>
            </Link>

            {/* ── DESKTOP LINKS ── */}
            <ul className="nav-links">
                <li>
                    <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                        Home
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/services" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                        Services
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/products" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                        Products
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/about" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                        About Us
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/contact" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                        Contact
                    </NavLink>
                </li>
            </ul>

            {/* ── DESKTOP ACTIONS ── */}
            <div className="nav-actions">
                {user ? (
                    <>
                        <Link to={getDashboardLink()} className="nav-user-link" onClick={closeMenu}>
                            <span className="nav-user-avatar">👤</span>
                            {user.name}
                        </Link>
                        <button className="nav-logout-btn" onClick={handleLogout}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="nav-login-link" onClick={closeMenu}>Log In</Link>
                        <Link to="/appointment" className="nav-book-btn" onClick={closeMenu}>
                            📅 Book Appointment
                        </Link>
                    </>
                )}
            </div>

            {/* ── HAMBURGER (mobile) ── */}
            <button
                className={`hamburger ${menuOpen ? "open" : ""}`}
                onClick={toggleMenu}
                aria-label="Toggle menu"
            >
                <span />
                <span />
                <span />
            </button>

            {/* ── MOBILE MENU ── */}
            <div className={`mobile-menu ${menuOpen ? "show" : ""}`}>
                <NavLink to="/" end className={({ isActive }) => isActive ? "mob-link active" : "mob-link"} onClick={closeMenu}>🏠 Home</NavLink>
                <NavLink to="/services" className={({ isActive }) => isActive ? "mob-link active" : "mob-link"} onClick={closeMenu}>✂️ Services</NavLink>
                <NavLink to="/products" className={({ isActive }) => isActive ? "mob-link active" : "mob-link"} onClick={closeMenu}>🧴 Products</NavLink>
                <NavLink to="/about" className={({ isActive }) => isActive ? "mob-link active" : "mob-link"} onClick={closeMenu}>👤 About Us</NavLink>
                <NavLink to="/contact" className={({ isActive }) => isActive ? "mob-link active" : "mob-link"} onClick={closeMenu}>📞 Contact</NavLink>

                <div className="mob-divider"></div>

                {user ? (
                    <>
                        <Link to={getDashboardLink()} className="mob-link" onClick={closeMenu}>
                            📊 Dashboard ({user.role})
                        </Link>
                        <button className="mob-logout-btn" onClick={handleLogout}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="mob-link" onClick={closeMenu}>🔑 Log In</Link>
                        <Link to="/appointment" className="mob-book-btn" onClick={closeMenu}>📅 Book Appointment</Link>
                    </>
                )}
            </div>
        </nav>
    );
}