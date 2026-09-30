import { useEffect, useState } from "react";
import axios from "axios";

export default function ReceptionistDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchReceptionistDashboard = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/dashboard/receptionist");
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch receptionist dashboard", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceptionistDashboard();
  }, []);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);
      const res = await axios.put(`http://localhost:5001/api/appointments/${appointmentId}/status`, {
        status: newStatus
      });
      if (res.data.success) {
        fetchReceptionistDashboard();
      }
    } catch (error) {
      console.error("Failed to update status", error);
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
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading reception metrics...</p>;
  }

  const {
    todayAppointments = [],
    pendingAppointments = [],
    availableBarbers = [],
    recentCustomers = [],
    todayCount = 0,
    pendingCount = 0
  } = dashboardData || {};

  return (
    <>
      {/* Stat Cards Grid */}
      <div className="receptionist-stats-grid">
        <div className="receptionist-stat-card">
          <div className="receptionist-stat-icon" style={{ color: '#4318ff', background: '#f4f7fe' }}>📖</div>
          <div className="receptionist-stat-info">
            <h3>Today's Bookings</h3>
            <p>{todayCount}</p>
          </div>
        </div>

        <div className="receptionist-stat-card">
          <div className="receptionist-stat-icon" style={{ color: '#ffb547', background: '#fff7e8' }}>⌛</div>
          <div className="receptionist-stat-info">
            <h3>Pending Requests</h3>
            <p>{pendingCount}</p>
          </div>
        </div>

        <div className="receptionist-stat-card">
          <div className="receptionist-stat-icon" style={{ color: '#05cd99', background: '#e6faf3' }}>💈</div>
          <div className="receptionist-stat-info">
            <h3>Available Barbers</h3>
            <p>{availableBarbers.length}</p>
          </div>
        </div>

        <div className="receptionist-stat-card">
          <div className="receptionist-stat-icon" style={{ color: '#884dff', background: '#f3e8ff' }}>👥</div>
          <div className="receptionist-stat-info">
            <h3>Registered Customers</h3>
            <p>{recentCustomers.length}</p>
          </div>
        </div>
      </div>

      {/* Pending Appointments Action Card */}
      <div className="receptionist-card">
        <div className="receptionist-card-header">
          <h2>Pending Booking Requests</h2>
          <span className="receptionist-badge status-pending">{pendingCount} Pending</span>
        </div>

        <div className="receptionist-table-wrapper">
          <table className="receptionist-table">
            <thead>
              <tr>
                <th>Date & Slot</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Service</th>
                <th>Assigned Barber</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingAppointments.map((apt) => (
                <tr key={apt._id}>
                  <td style={{ fontWeight: 600 }}>
                    <div>{new Date(apt.date).toLocaleDateString()}</div>
                    <div style={{ color: '#707eae', fontSize: '0.85rem' }}>{apt.timeSlot}</div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{apt.customer?.name || 'Customer'}</td>
                  <td>{apt.customer?.phone || 'N/A'}</td>
                  <td>{apt.service?.name || 'Service'}</td>
                  <td style={{ color: apt.barber ? '#2b3674' : '#ff5b5b', fontWeight: 500 }}>
                    {apt.barber?.name || 'Unassigned'}
                  </td>
                  <td>
                    {updatingId === apt._id ? (
                      <span style={{ fontSize: '0.85rem', color: '#707eae' }}>Updating...</span>
                    ) : (
                      <>
                        <button 
                          className="action-btn btn-confirm"
                          onClick={() => handleStatusChange(apt._id, 'Confirmed')}
                        >
                          Confirm
                        </button>
                        <button 
                          className="action-btn btn-cancel"
                          onClick={() => handleStatusChange(apt._id, 'Cancelled')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {pendingAppointments.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#707eae', padding: '20px' }}>
                    No pending booking requests at this time.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Today's Appointments Schedule */}
      <div className="receptionist-card">
        <div className="receptionist-card-header">
          <h2>Today's Appointments</h2>
        </div>

        <div className="receptionist-table-wrapper">
          <table className="receptionist-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Customer</th>
                <th>Barber</th>
                <th>Service</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {todayAppointments.map((apt) => (
                <tr key={apt._id}>
                  <td style={{ fontWeight: 600 }}>{apt.timeSlot}</td>
                  <td style={{ fontWeight: 600 }}>{apt.customer?.name || 'Customer'}</td>
                  <td>{apt.barber?.name || 'Unassigned'}</td>
                  <td>{apt.service?.name || 'Service'}</td>
                  <td>
                    <span className={`receptionist-badge ${getStatusBadgeClass(apt.status)}`}>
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
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {todayAppointments.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#707eae', padding: '20px' }}>
                    No appointments scheduled for today yet.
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
