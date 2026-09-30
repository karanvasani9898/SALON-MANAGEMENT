import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminAppointmentsManagement() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal State for Edit Status
  const [showModal, setShowModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [newStatus, setNewStatus] = useState("Pending");

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5001/api/appointments", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch appointments", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleOpenEdit = (appt) => {
    setSelectedAppt(appt);
    setNewStatus(appt.status || "Pending");
    setShowModal(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedAppt) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5001/api/appointments/${selectedAppt._id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMessage({ type: "success", text: "Appointment status updated successfully!" });
        setShowModal(false);
        fetchAppointments();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to update status" });
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Completed': return { color: '#05cd99', bg: '#e6faf3' };
      case 'Cancelled': return { color: '#ff5b5b', bg: '#ffebee' };
      case 'Pending': return { color: '#ffb547', bg: '#fff7e8' };
      case 'In Progress': return { color: '#4318ff', bg: '#f4f7fe' };
      case 'Confirmed': return { color: '#884dff', bg: '#f3e8ff' };
      default: return { color: '#707eae', bg: '#f4f7fe' };
    }
  };

  return (
    <div style={{ background: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.02)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.2rem', color: '#2b3674', margin: 0 }}>All Appointments</h2>
      </div>

      {message.text && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          background: message.type === 'success' ? '#e6faf3' : '#ffebee',
          color: message.type === 'success' ? '#05cd99' : '#ff5b5b',
          fontWeight: 500
        }}>
          {message.text}
        </div>
      )}

      {loading ? (
        <p style={{ color: "#707eae" }}>Loading appointments list...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e0e5f2' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Date & Time</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Customer</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Barber</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Service</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Amount</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => {
                const statusStyle = getStatusStyle(appointment.status);
                return (
                  <tr key={appointment._id} style={{ borderBottom: '1px solid #f4f7fe' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ color: '#2b3674', fontWeight: 600 }}>{new Date(appointment.date).toLocaleDateString()}</div>
                      <div style={{ color: '#707eae', fontSize: '0.85rem' }}>{appointment.timeSlot} {appointment.endTime ? `- ${appointment.endTime}` : ''}</div>
                    </td>
                    <td style={{ padding: '16px', color: '#2b3674', fontWeight: 600 }}>
                      {appointment.customer?.name || 'Unknown'}
                    </td>
                    <td style={{ padding: '16px', color: '#707eae' }}>
                      {appointment.barber?.name || 'Unassigned'}
                    </td>
                    <td style={{ padding: '16px', color: '#707eae', fontWeight: 500 }}>
                      {appointment.service?.name || 'Unknown Service'}
                    </td>
                    <td style={{ padding: '16px', color: '#05cd99', fontWeight: 700 }}>
                      ${appointment.totalAmount?.toFixed(2) || '0.00'}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        background: statusStyle.bg, 
                        color: statusStyle.color, 
                        padding: '6px 12px', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem', 
                        fontWeight: 600 
                      }}>
                        {appointment.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <button 
                        onClick={() => handleOpenEdit(appointment)}
                        style={{ background: 'transparent', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Edit Status
                      </button>
                    </td>
                  </tr>
                );
              })}
              {appointments.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#707eae' }}>No appointments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal to update status */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', width: '400px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0, color: '#2b3674' }}>Update Appointment Status</h3>
            <form onSubmit={handleUpdateStatus}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '8px' }}>Select New Status</label>
                <select 
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  style={{ padding: '8px 16px', border: 'none', background: '#f4f7fe', color: '#707eae', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ padding: '8px 16px', border: 'none', background: '#4318ff', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
