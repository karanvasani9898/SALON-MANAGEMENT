import { useEffect, useState } from "react";
import axios from "axios";

export default function BarberDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchBarberDashboard = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/dashboard/barber");
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch barber dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBarberDashboard();
  }, []);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);
      const res = await axios.put(`http://localhost:5001/api/appointments/${appointmentId}/status`, {
        status: newStatus
      });
      if (res.data.success) {
        fetchBarberDashboard();
      }
    } catch (error) {
      console.error("Failed to update appointment status", error);
      alert(error.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Completed': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      case 'Pending': return 'status-pending';
      case 'In Progress': return 'status-inprogress';
      case 'Confirmed': return 'status-confirmed';
      default: return 'status-pending';
    }
  };

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading barber metrics & schedule...</p>;
  }

  const { todayAppointments = [], upcomingAppointments = [], monthlyEarnings = {}, totalCompleted = 0, commissionRate = 0 } = dashboardData || {};

  return (
    <>
      {/* Metrics Cards Grid */}
      <div className="barber-stats-grid">
        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#4318ff', background: '#f4f7fe' }}>📅</div>
          <div className="barber-stat-info">
            <h3>Today's Bookings</h3>
            <p>{todayAppointments.length}</p>
          </div>
        </div>

        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#05cd99', background: '#e6faf3' }}>💵</div>
          <div className="barber-stat-info">
            <h3>Monthly Earnings</h3>
            <p>${(monthlyEarnings.totalEarnings || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#ffb547', background: '#fff7e8' }}>✂️</div>
          <div className="barber-stat-info">
            <h3>Services Completed</h3>
            <p>{totalCompleted}</p>
          </div>
        </div>

        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#884dff', background: '#f3e8ff' }}>💎</div>
          <div className="barber-stat-info">
            <h3>Commission Rate</h3>
            <p>{commissionRate}%</p>
          </div>
        </div>
      </div>

      {/* Today's Appointments Section */}
      <div className="barber-card">
        <div className="barber-card-header">
          <h2>Today's Appointments</h2>
          <span style={{ color: '#707eae', fontSize: '0.9rem' }}>
            {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>

        <div className="barber-table-wrapper">
          <table className="barber-table">
            <thead>
              <tr>
                <th>Time Slot</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Service</th>
                <th>Price</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {todayAppointments.map((apt) => (
                <tr key={apt._id}>
                  <td style={{ fontWeight: 600 }}>
                    {apt.timeSlot} {apt.endTime ? `- ${apt.endTime}` : ''}
                  </td>
                  <td style={{ fontWeight: 600 }}>{apt.customer?.name || 'Customer'}</td>
                  <td>{apt.customer?.phone || 'N/A'}</td>
                  <td>{apt.service?.name || 'Service'}</td>
                  <td style={{ color: '#05cd99', fontWeight: 700 }}>${apt.service?.price?.toFixed(2) || '0.00'}</td>
                  <td>
                    <span className={`barber-badge ${getStatusBadgeClass(apt.status)}`}>
                      {apt.status}
                    </span>
                  </td>
                  <td>
                    {updatingId === apt._id ? (
                      <span style={{ fontSize: '0.85rem', color: '#707eae' }}>Updating...</span>
                    ) : (
                      <>
                        {apt.status !== 'In Progress' && apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                          <button 
                            className="action-btn btn-inprogress"
                            onClick={() => handleStatusChange(apt._id, 'In Progress')}
                          >
                            In Progress
                          </button>
                        )}
                        {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                          <button 
                            className="action-btn btn-complete"
                            onClick={() => handleStatusChange(apt._id, 'Completed')}
                          >
                            Complete
                          </button>
                        )}
                        {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                          <button 
                            className="action-btn btn-cancel"
                            onClick={() => handleStatusChange(apt._id, 'Cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {todayAppointments.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: '#707eae', padding: '24px' }}>
                    No appointments scheduled for today.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming Appointments Preview Section */}
      <div className="barber-card">
        <div className="barber-card-header">
          <h2>Upcoming Bookings</h2>
        </div>
        <div className="barber-table-wrapper">
          <table className="barber-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingAppointments.map((apt) => (
                <tr key={apt._id}>
                  <td style={{ fontWeight: 600 }}>{new Date(apt.date).toLocaleDateString()}</td>
                  <td>{apt.timeSlot}</td>
                  <td>{apt.customer?.name || 'Customer'}</td>
                  <td>{apt.service?.name || 'Service'}</td>
                  <td style={{ color: '#05cd99', fontWeight: 700 }}>${apt.service?.price?.toFixed(2) || '0.00'}</td>
                  <td>
                    <span className={`barber-badge ${getStatusBadgeClass(apt.status)}`}>
                      {apt.status}
                    </span>
                  </td>
                </tr>
              ))}
              {upcomingAppointments.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#707eae', padding: '24px' }}>
                    No upcoming appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
