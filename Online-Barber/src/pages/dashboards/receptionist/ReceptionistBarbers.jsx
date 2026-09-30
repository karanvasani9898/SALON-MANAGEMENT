import { useEffect, useState } from "react";
import axios from "axios";

export default function ReceptionistBarbers() {
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBarbers = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/dashboard/receptionist");
        if (res.data.success) {
          setBarbers(res.data.data.availableBarbers || []);
        }
      } catch (error) {
        console.error("Failed to fetch barbers", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBarbers();
  }, []);

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading active barbers...</p>;
  }

  return (
    <div className="receptionist-card">
      <div className="receptionist-card-header">
        <h2>Active Salon Barbers & Specialists</h2>
        <span className="receptionist-badge status-completed">{barbers.length} Active Barbers</span>
      </div>

      <div className="receptionist-table-wrapper">
        <table className="receptionist-table">
          <thead>
            <tr>
              <th>Barber Name</th>
              <th>Specializations</th>
              <th>Working Hours</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {barbers.map((b) => (
              <tr key={b._id}>
                <td style={{ fontWeight: 600, color: '#2b3674' }}>💈 {b.name}</td>
                <td>
                  {b.specializations && b.specializations.length > 0 ? (
                    b.specializations.map((s, i) => (
                      <span 
                        key={i} 
                        style={{
                          background: '#f4f7fe',
                          color: '#4318ff',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          marginRight: '6px',
                          fontWeight: 500
                        }}
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: '#707eae' }}>General Styling</span>
                  )}
                </td>
                <td style={{ color: '#707eae' }}>
                  {b.workingHours?.start || '09:00'} - {b.workingHours?.end || '18:00'}
                </td>
                <td>
                  <span className="receptionist-badge status-completed">Available</span>
                </td>
              </tr>
            ))}
            {barbers.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: '#707eae', padding: '24px' }}>
                  No barbers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
