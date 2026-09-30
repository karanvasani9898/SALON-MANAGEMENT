import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Services.css';

export default function Services({ onSelectService }) {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceCap, setPriceCap] = useState(100);
  const [maxDuration, setMaxDuration] = useState(120);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
    fetchServices();
  }, []);

  useEffect(() => {
    fetchServices();
  }, [selectedCategory, priceCap, maxDuration, searchQuery]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/services/categories');
      if (res.data.success) {
        setCategories(['All', ...res.data.data]);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const fetchServices = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (priceCap < 100) params.maxPrice = priceCap;
      if (maxDuration < 120) params.maxDuration = maxDuration;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await axios.get('http://localhost:5001/api/services', { params });
      if (res.data.success) {
        setServices(res.data.data);
      }
    } catch (err) {
      setError('Failed to load services. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setPriceCap(100);
    setMaxDuration(120);
  };

  return (
    <div className="service-discovery-portal">
      {/* Header Banner */}
      <div className="portal-header">
        <span className="portal-badge">Service Management</span>
        <h2>Explore Our Premium Salon Treatments</h2>
        <p>Filter, search, and find tailored services crafted by top styling specialists.</p>
      </div>

      {/* Control Panel: Text Search & Filters */}
      <div className="portal-controls">
        <div className="search-bar-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search treatments (e.g., Haircut, Beard Trim, Coloring)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        {/* Category Folders / Tabs */}
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'All' ? '✨ All Treatments' : cat}
            </button>
          ))}
        </div>

        {/* Client-Side Filter Hooks: Price & Duration Slider */}
        <div className="filter-sliders-grid">
          <div className="filter-card">
            <div className="filter-header">
              <label htmlFor="priceCap">Max Price Cap</label>
              <span className="filter-val">${priceCap}</span>
            </div>
            <input
              id="priceCap"
              type="range"
              min="10"
              max="100"
              step="5"
              value={priceCap}
              onChange={(e) => setPriceCap(Number(e.target.value))}
              className="slider"
            />
          </div>

          <div className="filter-card">
            <div className="filter-header">
              <label htmlFor="maxDuration">Max Duration</label>
              <span className="filter-val">{maxDuration} mins</span>
            </div>
            <input
              id="maxDuration"
              type="range"
              min="15"
              max="120"
              step="15"
              value={maxDuration}
              onChange={(e) => setMaxDuration(Number(e.target.value))}
              className="slider"
            />
          </div>

          <button className="reset-filters-btn" onClick={handleResetFilters}>
            🔄 Reset Filters
          </button>
        </div>
      </div>

      {/* Service Metadata Cards Grid */}
      {loading ? (
        <div className="services-loading">
          <div className="spinner"></div>
          <p>Loading treatments...</p>
        </div>
      ) : error ? (
        <div className="services-error">{error}</div>
      ) : services.length === 0 ? (
        <div className="no-services-found">
          <p>⚠️ No treatments found matching your filter criteria.</p>
          <button onClick={handleResetFilters} className="reset-btn-alt">Clear Filters</button>
        </div>
      ) : (
        <div className="service-cards-grid">
          {services.map((service) => (
            <div key={service._id} className="service-card">
              <div className="service-card-badge">{service.category}</div>
              <h3 className="service-title">{service.name}</h3>
              <p className="service-desc">{service.description || 'Professional styling service provided by our top specialists.'}</p>
              
              <div className="service-specs">
                <div className="spec-item">
                  <span className="spec-icon">⏱️</span>
                  <span>{service.duration} Mins</span>
                </div>
                <div className="spec-item">
                  <span className="spec-icon">🏷️</span>
                  <span className="spec-price">${service.price.toFixed(2)}</span>
                </div>
              </div>

              {onSelectService && (
                <button 
                  className="select-service-btn" 
                  onClick={() => onSelectService(service)}
                >
                  Select & Book ➔
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
