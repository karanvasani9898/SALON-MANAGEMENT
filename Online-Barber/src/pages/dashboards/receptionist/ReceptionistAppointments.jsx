import { useEffect, useState } from "react";
import axios from "axios";

export default function ReceptionistAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchData = async () => {
    try {
      const [aptRes, barberRes] = await Promise.all([
        axios.get("http://localhost:5001/api/appointments"),
        axios.get("http://localhost:5001/api/dashboard/receptionist")
      ]);

      if (aptRes.data.success) {
        setAppointments(aptRes.data.data);
      }
      if (barberRes.data.success) {
        setBarbers(barberRes.data.data.availableBarbers || []);
      }
    } catch (error) {
      console.error("Failed to fetch appointments data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);
      const res = await axios.put(`http://localhost:5001/api/appointments/${appointmentId}/status`, {
        status: newStatus
      });
      if (res.data.success) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to update status", error);
      alert(error.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssignBarber = async (appointmentId, barberId) => {
    if (!barberId) return;
    try {
      setUpdatingId(appointmentId);
      const res = await axios.put(`http://localhost:5001/api/appointments/${appointmentId}/assign`, {
        barberId
      });
      if (res.data.success) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to assign barber", error);
      alert(error.response?.data?.message || "Failed to assign barber");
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
    <div className="receptionist-card">
      <div className="receptionist-card-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <h2>All Appointments Management</h2>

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

      <div className="receptionist-table-wrapper">
        <table className="receptionist-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Barber</th>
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
                  <div style={{ color: '#707eae', fontSize: '0.85rem' }}>{apt.timeSlot}</div>
                </td>
                <td style={{ fontWeight: 600 }}>{apt.customer?.name || 'Customer'}</td>
                <td>{apt.service?.name || 'Service'}</td>
                <td>
                  {apt.barber?.name ? (
                    <span style={{ fontWeight: 500, color: '#2b3674' }}>{apt.barber.name}</span>
                  ) : (
                    <select
                      onChange={(e) => handleAssignBarber(apt._id, e.target.value)}
                      defaultValue=""
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid #e0e5f2',
                        fontSize: '0.85rem',
                        color: '#ff5b5b'
                      }}
                    >
                      <option value="" disabled>+ Assign Barber</option>
                      {barbers.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td style={{ color: '#05cd99', fontWeight: 700 }}>
                  ${(apt.totalAmount || apt.service?.price || 0).toFixed(2)}
                </td>
                <td>
                  <span className={`receptionist-badge ${getStatusBadgeClass(apt.status)}`}>
                    {apt.status}
                  </span>
                </td>
                <td>
                  {updatingId === apt._id ? (
                    <span style={{ fontSize: '0.85rem', color: '#707eae' }}>Updating...</span>
                  ) : (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {apt.status !== 'Confirmed' && apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                        <button 
                          className="action-btn btn-confirm"
                          onClick={() => handleStatusChange(apt._id, 'Confirmed')}
                        >
                          Confirm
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
