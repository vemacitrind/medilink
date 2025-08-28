import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Appointments.css';

const AppointmentList = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/appointments/');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}/update/`, { status });
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    if (filter === 'all') return true;
    return appointment.status === filter;
  });

  if (loading) {
    return <div className="loading">Loading appointments...</div>;
  }

  return (
    <div className="appointments-container">
      <div className="appointments-header">
        <h1>
          {user?.user_type === 'patient' ? 'My Appointments' : 
           user?.user_type === 'doctor' ? 'Patient Appointments' : 
           'All Appointments'}
        </h1>
        
        <div className="appointment-filters">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button 
            className={filter === 'confirmed' ? 'active' : ''}
            onClick={() => setFilter('confirmed')}
          >
            Confirmed
          </button>
          <button 
            className={filter === 'completed' ? 'active' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      <div className="appointments-list">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <div key={appointment.id} className="appointment-card">
              <div className="appointment-info">
                <div className="appointment-main">
                  <h3>
                    {user?.user_type === 'patient' 
                      ? `Dr. ${appointment.doctor_name}`
                      : appointment.patient_name
                    }
                  </h3>
                  {appointment.doctor_specialization && (
                    <p className="specialization">{appointment.doctor_specialization}</p>
                  )}
                  <p className="appointment-datetime">
                    📅 {appointment.appointment_date} at {appointment.appointment_time}
                  </p>
                  <p className="appointment-reason">
                    <strong>Reason:</strong> {appointment.reason}
                  </p>
                  {appointment.notes && (
                    <p className="appointment-notes">
                      <strong>Notes:</strong> {appointment.notes}
                    </p>
                  )}
                </div>
                
                <div className="appointment-status">
                  <span className={`status-badge status-${appointment.status}`}>
                    {appointment.status}
                  </span>
                </div>
              </div>

              {user?.user_type === 'doctor' && appointment.status === 'pending' && (
                <div className="appointment-actions">
                  <button 
                    className="btn btn-success"
                    onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                  >
                    Accept
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                  >
                    Reject
                  </button>
                </div>
              )}

              {user?.user_type === 'patient' && appointment.status === 'pending' && (
                <div className="appointment-actions">
                  <button 
                    className="btn btn-danger"
                    onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                  >
                    Cancel
                  </button>
                </div>
              )}

              {appointment.status === 'confirmed' && (
                <div className="appointment-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={() => alert('Chat feature coming soon!')}
                  >
                    Chat
                  </button>
                  {user?.user_type === 'doctor' && (
                    <button 
                      className="btn btn-success"
                      onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-appointments">
            <h3>No appointments found</h3>
            <p>
              {filter === 'all' 
                ? 'You have no appointments yet.' 
                : `No ${filter} appointments found.`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentList;
