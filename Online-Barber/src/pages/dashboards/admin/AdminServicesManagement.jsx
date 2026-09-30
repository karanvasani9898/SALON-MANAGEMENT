import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminServicesManagement() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "Haircut",
    description: "",
    duration: 30,
    price: 25,
    isActive: true,
  });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5001/api/services");
      if (res.data.success) {
        setServices(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch services", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenAddModal = () => {
    setEditingService(null);
    setFormData({
      name: "",
      category: "Haircut",
      description: "",
      duration: 30,
      price: 25,
      isActive: true,
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name || "",
      category: service.category || "Haircut",
      description: service.description || "",
      duration: service.duration || 30,
      price: service.price || 0,
      isActive: service.isActive !== undefined ? service.isActive : true,
    });
    setShowModal(true);
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(`http://localhost:5001/api/services/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setMessage({ type: "success", text: "Service deleted successfully!" });
        fetchServices();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to delete service" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const payload = {
        ...formData,
        price: Number(formData.price),
        duration: Number(formData.duration),
      };

      if (editingService) {
        const res = await axios.put(`http://localhost:5001/api/services/${editingService._id}`, payload, config);
        if (res.data.success) {
          setMessage({ type: "success", text: "Service updated successfully!" });
          setShowModal(false);
          fetchServices();
        }
      } else {
        const res = await axios.post("http://localhost:5001/api/services", payload, config);
        if (res.data.success) {
          setMessage({ type: "success", text: "Service created successfully!" });
          setShowModal(false);
          fetchServices();
        }
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Operation failed" });
    }
  };

  return (
    <div style={{ background: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.02)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.2rem', color: '#2b3674', margin: 0 }}>All Services</h2>
        <button 
          onClick={handleOpenAddModal}
          style={{ background: '#4318ff', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
        >
          + Add Service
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
        <p style={{ color: "#707eae" }}>Loading services list...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e0e5f2' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Service Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Category</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Duration</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Price</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service._id} style={{ borderBottom: '1px solid #f4f7fe' }}>
                  <td style={{ padding: '16px', color: '#2b3674', fontWeight: 600 }}>{service.name}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ background: '#f4f7fe', color: '#4318ff', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
                      {service.category}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#707eae', fontWeight: 500 }}>{service.duration} mins</td>
                  <td style={{ padding: '16px', color: '#05cd99', fontWeight: 700 }}>${Number(service.price).toFixed(2)}</td>
                  <td style={{ padding: '16px' }}>
                    {service.isActive ? (
                      <span style={{ color: '#05cd99', fontWeight: 600, fontSize: '0.9rem' }}>• Active</span>
                    ) : (
                      <span style={{ color: '#ff5b5b', fontWeight: 600, fontSize: '0.9rem' }}>• Inactive</span>
                    )}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button 
                      onClick={() => handleOpenEditModal(service)}
                      style={{ background: 'transparent', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600, marginRight: '12px' }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteService(service._id)}
                      style={{ background: 'transparent', border: 'none', color: '#ff5b5b', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#707eae' }}>No services found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Add / Edit Service */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', width: '450px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0, color: '#2b3674' }}>{editingService ? "Edit Service" : "Add New Service"}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Service Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Category</label>
                <input 
                  type="text" 
                  value={formData.category} 
                  onChange={(e) => setFormData({...formData, category: e.target.value})} 
                  required 
                  placeholder="e.g. Haircut, Beard, Styling"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={formData.price} 
                    onChange={(e) => setFormData({...formData, price: e.target.value})} 
                    required 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Duration (mins)</label>
                  <input 
                    type="number" 
                    value={formData.duration} 
                    onChange={(e) => setFormData({...formData, duration: e.target.value})} 
                    required 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Description</label>
                <textarea 
                  rows="3"
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input 
                  type="checkbox" 
                  id="isActiveService"
                  checked={formData.isActive} 
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})} 
                />
                <label htmlFor="isActiveService" style={{ fontSize: '0.9rem', color: '#2b3674', fontWeight: 500 }}>Active Service</label>
              </div>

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
                  {editingService ? "Save Changes" : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
