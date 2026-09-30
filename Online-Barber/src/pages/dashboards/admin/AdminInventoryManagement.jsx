import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminInventoryManagement() {
  const [inventory, setInventory] = useState([]);
  const [storeProducts, setStoreProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [restockAmount, setRestockAmount] = useState(10);

  const [formData, setFormData] = useState({
    itemName: "",
    category: "Shampoo",
    currentStock: 50,
    minimumStock: 10,
    unit: "pieces",
    costPerUnit: 5,
    supplierName: "",
    supplierContact: "",
  });

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5001/api/inventory", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setInventory(res.data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch inventory", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStoreProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/products");
      if (res.data.success) {
        setStoreProducts(res.data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch store products", error);
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchStoreProducts();
  }, []);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      itemName: "",
      category: "Shampoo",
      currentStock: 50,
      minimumStock: 10,
      unit: "pieces",
      costPerUnit: 5,
      supplierName: "",
      supplierContact: "",
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      itemName: item.itemName || "",
      category: item.category || "Shampoo",
      currentStock: item.currentStock || 0,
      minimumStock: item.minimumStock || 10,
      unit: item.unit || "pieces",
      costPerUnit: item.costPerUnit || 0,
      supplierName: item.supplier?.name || "",
      supplierContact: item.supplier?.contact || "",
    });
    setShowModal(true);
  };

  const handleOpenRestockModal = (item) => {
    setEditingItem(item);
    setRestockAmount(10);
    setShowRestockModal(true);
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this inventory item?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(`http://localhost:5001/api/inventory/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setMessage({ type: "success", text: "Inventory item deleted successfully!" });
        fetchInventory();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to delete item" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const payload = {
        itemName: formData.itemName,
        category: formData.category,
        currentStock: Number(formData.currentStock),
        minimumStock: Number(formData.minimumStock),
        unit: formData.unit,
        costPerUnit: Number(formData.costPerUnit),
        supplier: {
          name: formData.supplierName,
          contact: formData.supplierContact,
        },
      };

      if (editingItem) {
        const res = await axios.put(`http://localhost:5001/api/inventory/${editingItem._id}`, payload, config);
        if (res.data.success) {
          setMessage({ type: "success", text: "Inventory item updated successfully!" });
          setShowModal(false);
          fetchInventory();
        }
      } else {
        const res = await axios.post("http://localhost:5001/api/inventory", payload, config);
        if (res.data.success) {
          setMessage({ type: "success", text: "Inventory item added successfully!" });
          setShowModal(false);
          fetchInventory();
        }
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Operation failed" });
    }
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5001/api/inventory/${editingItem._id}/restock`,
        { quantity: Number(restockAmount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMessage({ type: "success", text: `Restocked ${restockAmount} ${editingItem.unit} successfully!` });
        setShowRestockModal(false);
        fetchInventory();
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Restock failed" });
    }
  };

  return (
    <div style={{ background: '#ffffff', borderRadius: '16px', padding: '30px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.02)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.2rem', color: '#2b3674', margin: 0 }}>Salon Inventory & Stock Management</h2>
        <button 
          onClick={handleOpenAddModal}
          style={{ background: '#4318ff', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
        >
          + Add Stock Item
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
        <p style={{ color: "#707eae" }}>Loading salon inventory list...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: '#a3aed1', borderBottom: '1px solid #e0e5f2' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Item Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Category</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Current Stock</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Cost / Unit</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Stock Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item._id} style={{ borderBottom: '1px solid #f4f7fe' }}>
                  <td style={{ padding: '16px', color: '#2b3674', fontWeight: 600 }}>{item.itemName}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ background: '#f4f7fe', color: '#4318ff', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
                      {item.category}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#2b3674', fontWeight: 600 }}>
                    {item.currentStock} {item.unit}
                  </td>
                  <td style={{ padding: '16px', color: '#05cd99', fontWeight: 700 }}>
                    ${Number(item.costPerUnit).toFixed(2)}
                  </td>
                  <td style={{ padding: '16px' }}>
                    {item.isLowStock || item.currentStock <= item.minimumStock ? (
                      <span style={{ background: '#ffebee', color: '#ff5b5b', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                        ⚠️ Low Stock ({item.currentStock})
                      </span>
                    ) : (
                      <span style={{ background: '#e6faf3', color: '#05cd99', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
                        ✓ In Stock
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button 
                      onClick={() => handleOpenRestockModal(item)}
                      style={{ background: 'transparent', border: 'none', color: '#05cd99', cursor: 'pointer', fontWeight: 600, marginRight: '10px' }}
                    >
                      + Restock
                    </button>
                    <button 
                      onClick={() => handleOpenEditModal(item)}
                      style={{ background: 'transparent', border: 'none', color: '#4318ff', cursor: 'pointer', fontWeight: 600, marginRight: '10px' }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteItem(item._id)}
                      style={{ background: 'transparent', border: 'none', color: '#ff5b5b', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {inventory.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#707eae' }}>No inventory items recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', width: '450px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0, color: '#2b3674' }}>{editingItem ? "Edit Inventory Item" : "Add Inventory Item"}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Item Name</label>
                <input 
                  type="text"
                  list="store-product-names"
                  value={formData.itemName} 
                  onChange={(e) => {
                    const selectedName = e.target.value;
                    const matchedProduct = storeProducts.find(prod => prod.name === selectedName);
                    
                    if (matchedProduct) {
                      // Map Product categories to Inventory Categories
                      const categoryMap = {
                        'Hair Care': 'Shampoo',
                        'Skin Care': 'Face Cream',
                        'Beard Care': 'Oil',
                        'Styling': 'Hair Wax',
                        'Tools': 'Scissors',
                        'Accessories': 'Cape',
                        'Other': 'Other'
                      };
                      
                      setFormData(prev => ({
                        ...prev,
                        itemName: selectedName,
                        category: categoryMap[matchedProduct.category] || 'Other',
                        currentStock: matchedProduct.stockQuantity || 0,
                        costPerUnit: Math.round((matchedProduct.price * 0.6) * 100) / 100 // Estimated wholesale cost
                      }));
                    } else {
                      setFormData(prev => ({ ...prev, itemName: selectedName }));
                    }
                  }}
                  placeholder="Select or type item name..."
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
                <datalist id="store-product-names">
                  {storeProducts.map(prod => (
                    <option key={prod._id} value={prod.name} />
                  ))}
                </datalist>
              </div>

              <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Category</label>
                  <select 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  >
                    <option value="Shampoo">Shampoo</option>
                    <option value="Hair Wax">Hair Wax</option>
                    <option value="Hair Color">Hair Color</option>
                    <option value="Face Cream">Face Cream</option>
                    <option value="Gel">Gel</option>
                    <option value="Oil">Oil</option>
                    <option value="Razor">Razor</option>
                    <option value="Towel">Towel</option>
                    <option value="Cape">Cape</option>
                    <option value="Scissors">Scissors</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Unit</label>
                  <select 
                    value={formData.unit} 
                    onChange={(e) => setFormData({...formData, unit: e.target.value})} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  >
                    <option value="pieces">pieces</option>
                    <option value="bottles">bottles</option>
                    <option value="tubes">tubes</option>
                    <option value="packets">packets</option>
                    <option value="liters">liters</option>
                    <option value="kg">kg</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Current Stock</label>
                  <input 
                    type="number" 
                    value={formData.currentStock} 
                    onChange={(e) => setFormData({...formData, currentStock: e.target.value})} 
                    required 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Minimum Stock</label>
                  <input 
                    type="number" 
                    value={formData.minimumStock} 
                    onChange={(e) => setFormData({...formData, minimumStock: e.target.value})} 
                    required 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '5px' }}>Cost Per Unit ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.costPerUnit} 
                  onChange={(e) => setFormData({...formData, costPerUnit: e.target.value})} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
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
                  {editingItem ? "Save Changes" : "Create Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {showRestockModal && editingItem && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', width: '400px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0, color: '#2b3674' }}>Restock {editingItem.itemName}</h3>
            <form onSubmit={handleRestockSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#2b3674', fontWeight: 600, marginBottom: '8px' }}>Add Quantity ({editingItem.unit})</label>
                <input 
                  type="number" 
                  min="1"
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e0e5f2', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowRestockModal(false)} 
                  style={{ padding: '8px 16px', border: 'none', background: '#f4f7fe', color: '#707eae', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ padding: '8px 16px', border: 'none', background: '#05cd99', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Confirm Restock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
