import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './BookAppointment.css';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [formData, setFormData] = useState({
    appointment_date: '',
    appointment_time: '',
    reason: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDoctor();
  }, [doctorId]);

  useEffect(() => {
    if (formData.appointment_date && doctor) {
      fetchAvailableSlots();
    }
  }, [formData.appointment_date, doctor]);

  const fetchDoctor = async () => {
    try {
      // First try to get doctor by ID
      const response = await axios.get('/api/auth/doctors/');
      const doctors = response.data;
      
      // Find doctor by ID or username
      const foundDoctor = doctors.find(d => 
        d.id.toString() === doctorId || 
        d.user.toString() === doctorId ||
        d.user.toLowerCase().includes(doctorId.toLowerCase())
      );
      
      if (foundDoctor) {
        setDoctor(foundDoctor);
      } else {
        setError('Doctor not found');
      }
    } catch (error) {
      console.error('Error fetching doctor:', error);
      setError('Failed to load doctor information');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const response = await axios.get(
        `/api/appointments/doctor/${doctor.id}/availability/?date=${formData.appointment_date}`
      );
      setAvailableSlots(response.data.available_slots || []);
    } catch (error) {
      console.error('Error fetching available slots:', error);
      // Generate default time slots if API fails
      generateDefaultSlots();
    }
  };

  const generateDefaultSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 17; hour++) {
      for (let minute of [0, 30]) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    setAvailableSlots(slots);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await axios.post('/api/appointments/create/', {
        ...formData,
        doctor: doctor.id
      });
      
      alert('Appointment booked successfully!');
      navigate('/appointments');
    } catch (error) {
      const errorMessage = error.response?.data?.non_field_errors?.[0] || 
                          error.response?.data?.detail ||
                          'Failed to book appointment';
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading doctor information...</div>;
  }

  if (error && !doctor) {
    return (
      <div className="error-container">
        <div className="error">{error}</div>
        <button onClick={() => navigate('/doctors')} className="btn btn-primary">
          Back to Doctors
        </button>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="error-container">
        <div className="error">Doctor not found</div>
        <button onClick={() => navigate('/doctors')} className="btn btn-primary">
          Back to Doctors
        </button>
      </div>
    );
  }

  // Get today's date for min date
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="book-appointment-container">
      <div className="appointment-header">
        <h1>Book Appointment</h1>
        <p>Schedule your consultation with Dr. {doctor.user}</p>
      </div>

      <div className="appointment-content">
        <div className="doctor-summary">
          <div className="doctor-avatar">
            {doctor.user.charAt(0).toUpperCase()}
          </div>
          <div className="doctor-details">
            <h3>Dr. {doctor.user}</h3>
            <p className="specialization">{doctor.specialization}</p>
            <p className="experience">{doctor.experience_years} years experience</p>
            <p className="fee">Consultation Fee: ${doctor.consultation_fee}</p>
            <p className="availability">
              Available: {doctor.available_from} - {doctor.available_to}
            </p>
          </div>
        </div>

        <div className="appointment-form-container">
          {error && <div className="alert alert-error">{error}</div>}
          
          <form onSubmit={handleSubmit} className="appointment-form">
            <div className="form-group">
              <label htmlFor="appointment_date">Select Date</label>
              <input
                type="date"
                id="appointment_date"
                name="appointment_date"
                value={formData.appointment_date}
                onChange={handleChange}
                className="form-control"
                min={today}
                required
              />
            </div>

            {formData.appointment_date && (
              <div className="form-group">
                <label htmlFor="appointment_time">Select Time</label>
                <select
                  id="appointment_time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="">Choose a time slot</option>
                  {availableSlots.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
                {availableSlots.length === 0 && (
                  <p className="no-slots">No available slots for this date</p>
                )}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="reason">Reason for Visit</label>
              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                className="form-control"
                rows="4"
                placeholder="Please describe your symptoms or reason for consultation..."
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/doctors')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !formData.appointment_time}
              >
                {submitting ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
