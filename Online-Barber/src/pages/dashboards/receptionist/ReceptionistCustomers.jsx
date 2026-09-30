import { useEffect, useState } from "react";
import axios from "axios";

export default function ReceptionistCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/dashboard/receptionist");
        if (res.data.success) {
          setCustomers(res.data.data.recentCustomers || []);
        }
      } catch (error) {
        console.error("Failed to fetch customers", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading customer directory...</p>;
  }

  return (
    <div className="receptionist-card">
      <div className="receptionist-card-header">
        <h2>Registered Customer Directory</h2>
        <span className="receptionist-badge status-confirmed">{customers.length} Registered</span>
      </div>

      <div className="receptionist-table-wrapper">
        <table className="receptionist-table">
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Account Status</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id}>
                <td style={{ fontWeight: 600, color: '#2b3674' }}>👤 {c.name}</td>
                <td style={{ color: '#707eae' }}>{c.email}</td>
                <td style={{ color: '#707eae' }}>{c.phone || 'N/A'}</td>
                <td>
                  <span className="receptionist-badge status-completed">Active Customer</span>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: '#707eae', padding: '24px' }}>
                  No customer records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
