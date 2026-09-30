import { useEffect, useState } from "react";
import axios from "axios";

export default function BarberEarnings() {
  const [earningsData, setEarningsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEarnings = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/wages/my-earnings");
        if (res.data.success) {
          setEarningsData(res.data);
        }
      } catch (error) {
        console.error("Failed to fetch earnings", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, []);

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading earnings summary...</p>;
  }

  const { data: wageRecords = [], summary = {} } = earningsData || {};

  return (
    <>
      {/* Earnings Overview Stat Cards */}
      <div className="barber-stats-grid">
        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#05cd99', background: '#e6faf3' }}>💵</div>
          <div className="barber-stat-info">
            <h3>Total Earnings</h3>
            <p>${(summary.totalEarnings || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#4318ff', background: '#f4f7fe' }}>📈</div>
          <div className="barber-stat-info">
            <h3>Total Commission</h3>
            <p>${(summary.totalCommission || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#ffb547', background: '#fff7e8' }}>✂️</div>
          <div className="barber-stat-info">
            <h3>Services Rendered</h3>
            <p>{summary.totalServices || 0}</p>
          </div>
        </div>

        <div className="barber-stat-card">
          <div className="barber-stat-icon" style={{ color: '#884dff', background: '#f3e8ff' }}>💎</div>
          <div className="barber-stat-info">
            <h3>Commission Rate</h3>
            <p>{summary.commissionRate || 0}%</p>
          </div>
        </div>
      </div>

      {/* Wage Records Table */}
      <div className="barber-card">
        <div className="barber-card-header">
          <h2>Earnings & Wage Records</h2>
        </div>

        <div className="barber-table-wrapper">
          <table className="barber-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Service</th>
                <th>Service Amount</th>
                <th>Commission Rate</th>
                <th>Commission Earned</th>
                <th>Tips</th>
                <th>Total Earned</th>
                <th>Payout Status</th>
              </tr>
            </thead>
            <tbody>
              {wageRecords.map((wage) => (
                <tr key={wage._id}>
                  <td style={{ fontWeight: 600 }}>{new Date(wage.date).toLocaleDateString()}</td>
                  <td>{wage.service?.name || 'Service'}</td>
                  <td>${(wage.serviceAmount || 0).toFixed(2)}</td>
                  <td>{wage.commissionRate}%</td>
                  <td style={{ color: '#4318ff', fontWeight: 600 }}>
                    ${(wage.commissionEarned || 0).toFixed(2)}
                  </td>
                  <td>${(wage.tips || 0).toFixed(2)}</td>
                  <td style={{ color: '#05cd99', fontWeight: 700 }}>
                    ${(wage.totalEarning || 0).toFixed(2)}
                  </td>
                  <td>
                    <span className={`barber-badge ${wage.status === 'Paid' ? 'status-completed' : 'status-pending'}`}>
                      {wage.status || 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
              {wageRecords.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: '#707eae', padding: '24px' }}>
                    No wage or commission records found yet.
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
