import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../Dashboard.css";

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("appointments");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [apptRes, orderRes] = await Promise.all([
        axios.get("http://localhost:5001/api/appointments/my", config),
        axios.get("http://localhost:5001/api/orders/my", config),
      ]);

      if (apptRes.data.success) setAppointments(apptRes.data.data || []);
      if (orderRes.data.success) setOrders(orderRes.data.data || []);
    } catch (error) {
      console.error("Failed to fetch customer data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancelAppointment = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      setCancellingId(id);
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5001/api/appointments/${id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMessage({ type: "success", text: "Appointment cancelled successfully." });
        fetchData();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to cancel appointment" });
    } finally {
      setCancellingId(null);
    }
  };

  const handleCancelOrder = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5001/api/orders/${id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMessage({ type: "success", text: "Order cancelled successfully." });
        fetchData();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to cancel order" });
    }
  };

  // Helper stats counters
  const upcomingCount = appointments.filter(a => a.status === 'Pending' || a.status === 'Confirmed' || a.status === 'In Progress').length;
  const totalOrdersCount = orders.length;
  const totalSpent = appointments
    .filter(a => a.status === 'Completed')
    .reduce((sum, a) => sum + (a.totalAmount || a.service?.price || 0), 0) +
    orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Completed':
      case 'Delivered': return { color: '#05cd99', bg: '#e6faf3' };
      case 'Cancelled': return { color: '#ff5b5b', bg: '#ffebee' };
      case 'Pending': return { color: '#ffb547', bg: '#fff7e8' };
      case 'In Progress':
      case 'Processing': return { color: '#4318ff', bg: '#f4f7fe' };
      case 'Confirmed':
      case 'Shipped': return { color: '#884dff', bg: '#f3e8ff' };
      default: return { color: '#707eae', bg: '#f4f7fe' };
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header" style={{ background: "linear-gradient(135deg, #2563eb, #1d4ed8)", borderRadius: "16px" }}>
        <h1>Welcome back, <span>{user?.name || "Valued Customer"}</span>! 👋</h1>
        <p>Manage your appointments, product orders, and grooming history.</p>
      </div>

      {/* Action Buttons Bar */}
      <div className="dashboard-actions" style={{ marginBottom: "30px", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            className="primary-action"
            onClick={() => navigate("/appointment")}
            style={{ background: "#2563eb", padding: "12px 20px", fontSize: "0.95rem", borderRadius: "10px", fontWeight: 600 }}
          >
            ✂️ Book Appointment
          </button>
          <button
            className="primary-action"
            onClick={() => navigate("/products")}
            style={{ background: "#05cd99", padding: "12px 20px", fontSize: "0.95rem", borderRadius: "10px", fontWeight: 600 }}
          >
            🛍️ Shop Products
          </button>
        </div>
        <button className="secondary-action" onClick={logout} style={{ padding: "12px 20px" }}>
          Log Out
        </button>
      </div>

      {/* Stats Section */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>📅</div>
          <div className="stat-info">
            <h3>Upcoming Appointments</h3>
            <p>{upcomingCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#e6faf3", color: "#05cd99" }}>🛍️</div>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p>{totalOrdersCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#fff7e8", color: "#ffb547" }}>💳</div>
          <div className="stat-info">
            <h3>Total Spent</h3>
            <p>${totalSpent.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {message.text && (
        <div style={{
          padding: '14px 18px',
          borderRadius: '10px',
          marginBottom: '24px',
          background: message.type === 'success' ? '#e6faf3' : '#ffebee',
          color: message.type === 'success' ? '#05cd99' : '#ff5b5b',
          fontWeight: 500
        }}>
          {message.text}
        </div>
      )}

      {/* Content Tabs (Appointments / Orders) */}
      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)' }}>
        <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', paddingBottom: '12px' }}>
          <button
            onClick={() => setActiveTab("appointments")}
            style={{
              background: 'none', border: 'none', fontSize: '1.05rem', fontWeight: 700, cursor: 'pointer',
              color: activeTab === "appointments" ? "#2563eb" : "#64748b",
              borderBottom: activeTab === "appointments" ? "3px solid #2563eb" : "none",
              paddingBottom: '8px'
            }}
          >
            ✂️ My Appointments ({appointments.length})
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            style={{
              background: 'none', border: 'none', fontSize: '1.05rem', fontWeight: 700, cursor: 'pointer',
              color: activeTab === "orders" ? "#2563eb" : "#64748b",
              borderBottom: activeTab === "orders" ? "3px solid #2563eb" : "none",
              paddingBottom: '8px'
            }}
          >
            🛍️ My Product Orders ({orders.length})
          </button>
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading your data...</p>
        ) : activeTab === "appointments" ? (
          /* APPOINTMENTS TAB */
          appointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🗓️</div>
              <h3 style={{ color: '#1e293b', marginBottom: '8px' }}>No Appointments Found</h3>
              <p style={{ color: '#64748b', marginBottom: '20px' }}>You haven't placed any salon bookings yet.</p>
              <button className="primary-action" onClick={() => navigate("/appointment")} style={{ background: "#2563eb" }}>
                Book Appointment
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Date & Time</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Service</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Stylist</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Price</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => {
                    const statusStyle = getStatusStyle(appt.status);
                    const isCancelable = appt.status === 'Pending' || appt.status === 'Confirmed';
                    return (
                      <tr key={appt._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '16px' }}>
                          <div style={{ color: '#1e293b', fontWeight: 600 }}>{new Date(appt.date).toLocaleDateString()}</div>
                          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{appt.timeSlot}</div>
                        </td>
                        <td style={{ padding: '16px', color: '#1e293b', fontWeight: 600 }}>{appt.service?.name || "Treatment"}</td>
                        <td style={{ padding: '16px', color: '#475569' }}>{appt.barber?.name || "Stylist"}</td>
                        <td style={{ padding: '16px', color: '#05cd99', fontWeight: 700 }}>${(appt.totalAmount || appt.service?.price || 0).toFixed(2)}</td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '6px 14px', borderRadius: '20px', fontSize: '0.825rem', fontWeight: 600 }}>
                            {appt.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px' }}>
                          {isCancelable ? (
                            <button
                              onClick={() => handleCancelAppointment(appt._id)}
                              disabled={cancellingId === appt._id}
                              style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', padding: '6px 14px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                            >
                              {cancellingId === appt._id ? "Cancelling..." : "Cancel"}
                            </button>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>N/A</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          /* ORDERS TAB */
          orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🛍️</div>
              <h3 style={{ color: '#1e293b', marginBottom: '8px' }}>No Product Orders Placed</h3>
              <p style={{ color: '#64748b', marginBottom: '20px' }}>Browse our grooming products store to place your first order.</p>
              <button className="primary-action" onClick={() => navigate("/products")} style={{ background: "#05cd99" }}>
                Browse Products
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Order Date</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Products Purchased</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Total Price</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const statusStyle = getStatusStyle(order.status);
                    const isCancelable = order.status === 'Pending' || order.status === 'Processing';
                    return (
                      <tr key={order._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '16px', color: '#1e293b', fontWeight: 600 }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '16px', color: '#1e293b' }}>
                          {order.items?.map((item, idx) => (
                            <div key={idx} style={{ fontSize: '0.85rem' }}>
                              • {item.product?.name || "Product"} (x{item.quantity})
                            </div>
                          ))}
                        </td>
                        <td style={{ padding: '16px', color: '#05cd99', fontWeight: 700 }}>
                          ${order.totalAmount?.toFixed(2) || "0.00"}
                        </td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '6px 14px', borderRadius: '20px', fontSize: '0.825rem', fontWeight: 600 }}>
                            {order.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px' }}>
                          {isCancelable ? (
                            <button
                              onClick={() => handleCancelOrder(order._id)}
                              style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', padding: '6px 14px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                            >
                              Cancel Order
                            </button>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>N/A</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}
