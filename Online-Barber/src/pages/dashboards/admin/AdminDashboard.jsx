import { useEffect, useState, useCallback } from "react";
import axios from "axios";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true)>
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5001/api/analytics/overview", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setStats(res.data.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.error("Failed to fetch dashboard stats", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => fetchStats(), 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading) {
    return <p style={{ color: "#707eae", fontWeight: 500 }}>Loading live metrics...</p>;
  }

  return (
    <>
      {/* Refresh Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        {lastUpdated && (
          <span style={{ color: '#a3aed1', fontSize: '0.85rem' }}>Last updated: {lastUpdated}</span>
        )}
        <button
          onClick={() => fetchStats(true)}
          disabled={refreshing}
          style={{
            background: refreshing ? '#e0e5f2' : '#4318ff',
            color: refreshing ? '#707eae' : 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: refreshing ? 'not-allowed' : 'pointer',
            fontWeight: 600,
            fontSize: '0.875rem'
          }}
        >
          {refreshing ? '🔄 Refreshing...' : '🔄 Refresh Stats'}
        </button>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#4318ff', background: '#f4f7fe' }}>👥</div>
          <div className="admin-stat-info">
            <h3>Total Customers</h3>
            <p>{stats?.totalCustomers || 0}</p>
          </div>
        </div>
        
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#05cd99', background: '#e6faf3' }}>💵</div>
          <div className="admin-stat-info">
            <h3>Total Revenue</h3>
            <p>${stats?.totalRevenue ? Number(stats.totalRevenue).toFixed(2) : '0.00'}</p>
            <small style={{ color: '#a3aed1', fontSize: '0.75rem' }}>Appointments + Delivered Orders</small>
          </div>
        </div>
        
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#ffb547', background: '#fff7e8' }}>📅</div>
          <div className="admin-stat-info">
            <h3>Appointments</h3>
            <p>{stats?.totalAppointments || 0}</p>
          </div>
        </div>
        
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#f53d6b', background: '#ffebee' }}>💈</div>
          <div className="admin-stat-info">
            <h3>Active Staff</h3>
            <p>{stats?.totalStaff || 0}</p>
          </div>
        </div>
        
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#39b8ff', background: '#eaf6ff' }}>⭐</div>
          <div className="admin-stat-info">
            <h3>Active Services</h3>
            <p>{stats?.activeServices || 0}</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#884dff', background: '#f3e8ff' }}>🛍️</div>
          <div className="admin-stat-info">
            <h3>Product Orders</h3>
            <p>{stats?.totalOrders || 0}</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ color: '#884dff', background: '#f3e8ff' }}>📌</div>
          <div className="admin-stat-info">
            <h3>Today's Bookings</h3>
            <p>{stats?.todayAppointments || 0}</p>
          </div>
        </div>
      </div>

      {/* Placeholder for future charts / tables */}
      <div style={{ background: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.02)', marginTop: '20px' }}>
        <h2 style={{ fontSize: '1.2rem', color: '#2b3674', marginBottom: '20px' }}>Recent Activity</h2>
        <p style={{ color: '#a3aed1', fontSize: '0.9rem' }}>Activity logs and detailed charts will appear here...</p>
      </div>
    </>
  );
}
