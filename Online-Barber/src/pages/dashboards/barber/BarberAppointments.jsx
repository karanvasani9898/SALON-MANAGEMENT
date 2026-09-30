import { useEffect, useState } from "react";
import axios from "axios";

export default function BarberAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchBarberAppointments = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/appointments/barber");
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch barber appointments", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBarberAppointments();
  }, []);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);
      const res = await axios.put(`http://localhost:5001/api/appointments/${appointmentId}/status`, {
        status: newStatus
      });
      if (res.data.success) {
        fetchBarberAppointments();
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

  const filteredAppointments = filterStatus === "All" 
    ? appointments 
    : appointments.filter(a => a.status === filterStatus);

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading appointments...</p>;
  }

  return (
    <div className="barber-card">
      <div className="barber-card-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <h2>All Assigned Appointments</h2>

        {/* Filter Badges */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {["All", "Pending", "Confirmed", "In Progress", "Completed", "Cancelled"].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                border: '1px solid #e0e5f2',
                background: filterStatus === status ? '#4318ff' : '#ffffff',
                color: filterStatus === status ? '#ffffff' : '#707eae',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="barber-table-wrapper">
        <table className="barber-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Service</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.map((apt) => (
              <tr key={apt._id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{new Date(apt.date).toLocaleDateString()}</div>
                  <div style={{ color: '#707eae', fontSize: '0.85rem' }}>{apt.timeSlot} {apt.endTime ? `- ${apt.endTime}` : ''}</div>
                </td>
                <td style={{ fontWeight: 600 }}>{apt.customer?.name || 'Unknown'}</td>
                <td>{apt.customer?.phone || 'N/A'}</td>
                <td>{apt.service?.name || 'Service'}</td>
                <td style={{ color: '#05cd99', fontWeight: 700 }}>
                  ${(apt.totalAmount || apt.service?.price || 0).toFixed(2)}
                </td>
                <td>
                  <span className={`barber-badge ${getStatusBadgeClass(apt.status)}`}>
                    {apt.status}
                  </span>
                </td>
                <td>
                  {updatingId === apt._id ? (
                    <span style={{ fontSize: '0.85rem', color: '#707eae' }}>Updating...</span>
                  ) : (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {apt.status !== 'Confirmed' && apt.status !== 'In Progress' && apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                        <button 
                          className="action-btn btn-confirm"
                          onClick={() => handleStatusChange(apt._id, 'Confirmed')}
                        >
                          Confirm
                        </button>
                      )}
                      {apt.status !== 'In Progress' && apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                        <button 
                          className="action-btn btn-inprogress"
                          onClick={() => handleStatusChange(apt._id, 'In Progress')}
                        >
                          Start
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
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filteredAppointments.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: '#707eae', padding: '24px' }}>
                  No appointments found for status filter: <strong>{filterStatus}</strong>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
