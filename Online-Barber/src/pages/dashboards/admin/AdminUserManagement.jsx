import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal State for Add / Edit
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "Customer",
    isActive: true,
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5001/api/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      role: "Customer",
      isActive: true,
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      role: user.role || "Customer",
      isActive: user.isActive !== undefined ? user.isActive : true,
    });
    setShowModal(true);
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(`http://localhost:5001/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setMessage({ type: "success", text: "User deleted successfully!" });
        fetchUsers();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to delete user" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editingUser) {
        // Update user
        const updatePayload = { ...formData };
        if (!updatePayload.password) delete updatePayload.password;

        const res = await axios.put(`http://localhost:5001/api/users/${editingUser._id}`, updatePayload, config);
        if (res.data.success) {
          setMessage({ type: "success", text: "User updated successfully!" });
          setShowModal(false);
          fetchUsers();
        }
      } else {
        // Add new user via auth register or backend user creation
        const res = await axios.post("http://localhost:5001/api/auth/register", formData, config);
        if (res.data.success || res.data.token) {
          setMessage({ type: "success", text: "User created successfully!" });
          setShowModal(false);
          fetchUsers();
        }
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Operation failed" });
    }
  };

  return (
    <div style={{ background: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.02)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.2rem', color: '#2b3674', margin: 0 }}>All Users</h2>
        <button 
          onClick={handleOpenAddModal}
          style={{ background: '#4318ff', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
        >
          + Add User
        </button>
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
        <p style={{ color: "#707eae" }}>Loading users list...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e0e5f2' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Email</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Role</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} style={{ borderBottom: '1px solid #f4f7fe' }}>
                  <td style={{ padding: '16px', color: '#2b3674', fontWeight: 600 }}>{user.name}</td>
                  <td style={{ padding: '16px', color: '#707eae' }}>{user.email}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ background: '#f4f7fe', color: '#4318ff', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>{user.role}</span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    {user.isActive ? (
                      <span style={{ color: '#05cd99', fontWeight: 600, fontSize: '0.9rem' }}>• Active</span>
                    ) : (
                      <span style={{ color: '#ff5b5b', fontWeight: 600, fontSize: '0.9rem' }}>• Inactive</span>
                    )}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button 
                      onClick={() => handleOpenEditModal(user)}
                      style={{ background: 'transparent', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600, marginRight: '12px' }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteUser(user._id)}
                      style={{ background: 'transparent', border: 'none', color: '#ff5b5b', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#707eae' }}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Add / Edit */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', width: '450px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0, color: '#2b3674' }}>{editingUser ? "Edit User" : "Add New User"}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Email</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
              </div>

              {!editingUser && (
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Password</label>
                  <input 
                    type="password" 
                    value={formData.password} 
                    onChange={(e) => setFormData({...formData, password: e.target.value})} 
                    required 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Role</label>
                <select 
                  value={formData.role} 
                  onChange={(e) => setFormData({...formData, role: e.target.value})} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                >
                  <option value="Customer">Customer</option>
                  <option value="Barber">Barber</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {editingUser && (
                <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input 
                    type="checkbox" 
                    id="isActive"
                    checked={formData.isActive} 
                    onChange={(e) => setFormData({...formData, isActive: e.target.checked})} 
                  />
                  <label htmlFor="isActive" style={{ fontSize: '0.9rem', color: '#2b3674', fontWeight: 500 }}>Active User Account</label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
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
                  {editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
