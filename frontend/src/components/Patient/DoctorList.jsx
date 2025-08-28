import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './DoctorList.css';

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [specializations, setSpecializations] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [doctors, searchTerm, selectedSpecialization]);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/auth/doctors/');
      setDoctors(response.data);
      
      // Extract unique specializations
      const uniqueSpecs = [...new Set(response.data.map(doctor => doctor.specialization).filter(spec => spec))];
      setSpecializations(uniqueSpecs);
      setError('');
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setError('Failed to load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterDoctors = () => {
    let filtered = doctors;

    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        (doctor.user && doctor.user.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (doctor.specialization && doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedSpecialization) {
      filtered = filtered.filter(doctor => doctor.specialization === selectedSpecialization);
    }

    setFilteredDoctors(filtered);
  };

  const createChatWithDoctor = async (doctorId) => {
    try {
      await axios.post('/api/chat/rooms/create/', {
        room_type: 'patient_doctor',
        doctor: doctorId
      });
      alert('Chat room created! You can now chat with this doctor.');
    } catch (error) {
      console.error('Error creating chat:', error);
      alert('Failed to create chat room. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading doctors...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error">{error}</div>
        <button onClick={fetchDoctors} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="doctor-list-container">
      <div className="doctor-list-header">
        <h1>Find Doctors</h1>
        <p>Connect with qualified healthcare professionals</p>
      </div>

      <div className="doctor-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search doctors or specializations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <select
            value={selectedSpecialization}
            onChange={(e) => setSelectedSpecialization(e.target.value)}
            className="filter-select"
          >
            <option value="">All Specializations</option>
            {specializations.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="doctors-grid">
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doctor) => (
            <div key={doctor.id} className="doctor-card">
              <div className="doctor-avatar">
                {doctor.user ? doctor.user.charAt(0).toUpperCase() : 'D'}
              </div>
              
              <div className="doctor-info">
                <h3>Dr. {doctor.user || 'Unknown'}</h3>
                <p className="specialization">{doctor.specialization || 'General Practice'}</p>
                <p className="experience">{doctor.experience_years || 0} years experience</p>
                
                <div className="doctor-details">
                  <div className="detail-item">
                    <span className="detail-label">Fee:</span>
                    <span className="detail-value">${doctor.consultation_fee || 'N/A'}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Available:</span>
                    <span className="detail-value">
                      {doctor.available_from || '09:00'} - {doctor.available_to || '17:00'}
                    </span>
                  </div>
                  
                  {doctor.hospital_name && (
                    <div className="detail-item">
                      <span className="detail-label">Hospital:</span>
                      <span className="detail-value">{doctor.hospital_name}</span>
                    </div>
                  )}
                </div>
                
                <div className="doctor-actions">
                  <Link 
                    to={`/book-appointment/${doctor.id}`} 
                    className="btn btn-primary"
                  >
                    Book Appointment
                  </Link>
                  
                  <button 
                    className="btn btn-secondary"
                    onClick={() => createChatWithDoctor(doctor.id)}
                  >
                    Chat
                  </button>
                </div>
              </div>
              
              {doctor.is_verified && (
                <div className="verified-badge">
                  ✓ Verified
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-doctors">
            <h3>No doctors found</h3>
            <p>
              {searchTerm || selectedSpecialization 
                ? 'Try adjusting your search criteria' 
                : 'No doctors are currently available'
              }
            </p>
            {(searchTerm || selectedSpecialization) && (
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedSpecialization('');
                }}
                className="btn btn-secondary"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorList;
