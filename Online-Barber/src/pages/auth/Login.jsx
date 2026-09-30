import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

export default function Login() {
  const [data, setData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await login(data.email, data.password);
    
    if (result.success) {
      const userRole = result.user.role;
      
      if (userRole === "Admin") {
        navigate("/admin/dashboard");
      } else if (userRole === "Barber") {
        navigate("/barber/dashboard");
      } else if (userRole === "Receptionist") {
        navigate("/receptionist/dashboard");
      } else {
        navigate("/customer/dashboard");
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="simple-login-container">
      <div className="login-box">
        <div className="login-logo">
          <span className="logo-icon">✂️</span>
          <span className="logo-text">Online<strong>Barber</strong></span>
        </div>
        <h2 className="login-title">Sign In</h2>
        
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="simple-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={data.password}
              onChange={(e) => setData({ ...data, password: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="submit-btn">Login</button>
        </form>

        <p className="bottom-text">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
