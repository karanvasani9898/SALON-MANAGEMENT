import { useEffect, useState } from "react";
import axios from "axios";

export default function BarberSchedule() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/dashboard/barber");
        if (res.data.success) {
          setDashboardData(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch schedule", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading today's schedule...</p>;
  }

  const { todayAppointments = [] } = dashboardData || {};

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

  return (
    <div className="barber-card">
      <div className="barber-card-header">
        <div>
          <h2>Today's Shift & Timeline</h2>
          <p style={{ color: '#707eae', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <span className="barber-badge status-confirmed">Active Shift</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
        {todayAppointments.map((apt, idx) => (
          <div 
            key={apt._id || idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '20px',
              borderRadius: '12px',
              background: '#f4f7fe',
              borderLeft: `5px solid ${apt.status === 'Completed' ? '#05cd99' : apt.status === 'In Progress' ? '#4318ff' : '#884dff'}`,
              justifySpace: 'space-between'
            }}
          >
            <div style={{ minWidth: '130px' }}>
              <div style={{ fontWeight: 700, color: '#2b3674', fontSize: '1.1rem' }}>{apt.timeSlot}</div>
              <div style={{ color: '#707eae', fontSize: '0.85rem' }}>Duration: {apt.service?.duration || 30} mins</div>
            </div>

            <div style={{ flex: 1, paddingLeft: '20px' }}>
              <div style={{ fontWeight: 700, color: '#2b3674', fontSize: '1rem' }}>{apt.customer?.name || 'Customer'}</div>
              <div style={{ color: '#707eae', fontSize: '0.9rem' }}>Service: {apt.service?.name || 'Haircut'}</div>
              <div style={{ color: '#707eae', fontSize: '0.85rem' }}>Phone: {apt.customer?.phone || 'N/A'}</div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#05cd99', fontWeight: 700, fontSize: '1.1rem', marginBottom: '6px' }}>
                ${(apt.service?.price || 0).toFixed(2)}
              </div>
              <span className={`barber-badge ${getStatusBadgeClass(apt.status)}`}>
                {apt.status}
              </span>
            </div>
          </div>
        ))}

        {todayAppointments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#707eae' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>No booked slots for today yet.</p>
            <p style={{ fontSize: '0.9rem' }}>Check back later or view upcoming appointments in your schedule.</p>
          </div>
        )}
      </div>
    </div>
  );
}
