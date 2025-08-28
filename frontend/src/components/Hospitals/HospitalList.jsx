import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Hospitals.css';

const HospitalList = () => {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState([]);
  const [filteredHospitals, setFilteredHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showEmergencyOnly, setShowEmergencyOnly] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHospital, setNewHospital] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    services: '',
    emergency_services: false,
    description: ''
  });

  useEffect(() => {
    fetchHospitals();
  }, []);

  useEffect(() => {
    filterHospitals();
  }, [hospitals, searchTerm, showEmergencyOnly]);

  const fetchHospitals = async () => {
    try {
      const response = await axios.get('/api/hospitals/');
      setHospitals(response.data);
    } catch (error) {
      console.error('Error fetching hospitals:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterHospitals = () => {
    let filtered = hospitals;

    if (searchTerm) {
      filtered = filtered.filter(hospital =>
        hospital.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hospital.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hospital.services.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (showEmergencyOnly) {
      filtered = filtered.filter(hospital => hospital.emergency_services);
    }

    setFilteredHospitals(filtered);
  };

  const handleAddHospital = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/hospitals/create/', newHospital);
      setShowAddForm(false);
      setNewHospital({
        name: '',
        address: '',
        phone: '',
        email: '',
        services: '',
        emergency_services: false,
        description: ''
      });
      fetchHospitals();
      alert('Hospital added successfully!');
    } catch (error) {
      console.error('Error adding hospital:', error);
      alert('Failed to add hospital');
    }
  };

  const findNearbyHospitals = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await axios.get('/api/hospitals/nearby/', {
              params: {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                radius: 10
              }
            });
            setFilteredHospitals(response.data);
          } catch (error) {
            console.error('Error fetching nearby hospitals:', error);
          }
        },
        (error) => {
          alert('Unable to get your location');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser');
    }
  };

  if (loading) {
    return <div className="loading">Loading hospitals...</div>;
  }

  return (
    <div className="hospitals-container">
      <div className="hospitals-header">
        <h1>Hospitals</h1>
        <div className="hospital-actions">
          <button onClick={findNearbyHospitals} className="btn btn-secondary">
            📍 Find Nearby
          </button>
          {user?.user_type === 'admin' && (
            <button 
              onClick={() => setShowAddForm(true)} 
              className="btn btn-primary"
            >
              ➕ Add Hospital
            </button>
          )}
        </div>
      </div>

      <div className="hospital-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search hospitals, services, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showEmergencyOnly}
              onChange={(e) => setShowEmergencyOnly(e.target.checked)}
            />
            Emergency Services Only
          </label>
        </div>
      </div>

      {showAddForm && (
        <div className="add-hospital-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Hospital</h3>
              <button onClick={() => setShowAddForm(false)} className="close-btn">×</button>
            </div>
            <form onSubmit={handleAddHospital} className="hospital-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Hospital Name</label>
                  <input
                    type="text"
                    value={newHospital.name}
                    onChange={(e) => setNewHospital({...newHospital, name: e.target.value})}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={newHospital.phone}
                    onChange={(e) => setNewHospital({...newHospital, phone: e.target.value})}
                    className="form-control"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={newHospital.email}
                  onChange={(e) => setNewHospital({...newHospital, email: e.target.value})}
                  className="form-control"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={newHospital.address}
                  onChange={(e) => setNewHospital({...newHospital, address: e.target.value})}
                  className="form-control"
                  rows="3"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Services (comma-separated)</label>
                <input
                  type="text"
                  value={newHospital.services}
                  onChange={(e) => setNewHospital({...newHospital, services: e.target.value})}
                  className="form-control"
                  placeholder="Emergency, Cardiology, Pediatrics..."
                />
              </div>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newHospital.emergency_services}
                    onChange={(e) => setNewHospital({...newHospital, emergency_services: e.target.checked})}
                  />
                  Emergency Services Available
                </label>
              </div>
              
              <div className="form-actions">
                <button type="button" onClick={() => setShowAddForm(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="hospitals-grid">
        {filteredHospitals.length > 0 ? (
          filteredHospitals.map((hospital) => (
            <div key={hospital.id} className="hospital-card">
              <div className="hospital-header">
                <h3>{hospital.name}</h3>
                {hospital.emergency_services && (
                  <span className="emergency-badge">🚨 Emergency</span>
                )}
              </div>
              
              <div className="hospital-info">
                <p className="address">📍 {hospital.address}</p>
                <p className="contact">📞 {hospital.phone}</p>
                <p className="contact">✉️ {hospital.email}</p>
                
                {hospital.services && (
                  <div className="services">
                    <strong>Services:</strong>
                    <div className="service-tags">
                      {hospital.services.split(',').map((service, index) => (
                        <span key={index} className="service-tag">
                          {service.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {hospital.description && (
                  <p className="description">{hospital.description}</p>
                )}
                
                {hospital.distance && (
                  <p className="distance">📏 {hospital.distance} km away</p>
                )}
              </div>
              
              <div className="hospital-actions">
                <button 
                  className="btn btn-primary"
                  onClick={() => window.open(`tel:${hospital.phone}`)}
                >
                  Call
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(hospital.address)}`)}
                >
                  Directions
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-hospitals">
            <h3>No hospitals found</h3>
            <p>Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HospitalList;
