import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import '../Patient/Dashboard.css';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    appointments: { total: 0, pending: 0, confirmed: 0, completed: 0 },
    reports: { total_reports: 0, recent_reports: [] }
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [appointmentStats, reportStats, appointments] = await Promise.all([
        axios.get('/api/appointments/stats/'),
        axios.get('/api/medical-reports/statistics/'),
        axios.get('/api/appointments/')
      ]);

      setStats({
        appointments: appointmentStats.data,
        reports: reportStats.data
      });
      setRecentAppointments(appointments.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppointmentAction = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}/update/`, { status });
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, Dr. {user?.first_name}!</h1>
        <p>Manage your patients and appointments</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>{stats.appointments.total}</h3>
            <p>Total Appointments</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.appointments.pending}</h3>
            <p>Pending Requests</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.appointments.confirmed}</h3>
            <p>Confirmed Today</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>{stats.reports.total_reports}</h3>
            <p>Reports Created</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="quick-actions">
            <Link to="/appointments" className="action-card">
              <div className="action-icon">📅</div>
              <h3>Manage Appointments</h3>
              <p>View and manage patient appointments</p>
            </Link>
            
            <Link to="/chat" className="action-card">
              <div className="action-icon">💬</div>
              <h3>Patient Chat</h3>
              <p>Communicate with patients</p>
            </Link>
            
            <Link to="/medical-reports" className="action-card">
              <div className="action-icon">📄</div>
              <h3>Create Reports</h3>
              <p>Generate medical reports</p>
            </Link>
            
            <Link to="/profile" className="action-card">
              <div className="action-icon">👤</div>
              <h3>Update Profile</h3>
              <p>Manage your professional info</p>
            </Link>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Pending Appointments</h2>
            <Link to="/appointments" className="view-all-link">View All</Link>
          </div>
          <div className="appointments-list">
            {recentAppointments.filter(apt => apt.status === 'pending').length > 0 ? (
              recentAppointments
                .filter(apt => apt.status === 'pending')
                .map((appointment) => (
                  <div key={appointment.id} className="appointment-item doctor-appointment">
                    <div className="appointment-info">
                      <h4>{appointment.patient_name}</h4>
                      <p><strong>Reason:</strong> {appointment.reason}</p>
                      <p><strong>Date:</strong> {appointment.appointment_date} at {appointment.appointment_time}</p>
                    </div>
                    <div className="appointment-actions">
                      <button 
                        className="btn btn-success btn-sm"
                        onClick={() => handleAppointmentAction(appointment.id, 'confirmed')}
                      >
                        Accept
                      </button>
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleAppointmentAction(appointment.id, 'cancelled')}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
            ) : (
              <p className="no-data">No pending appointments</p>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Today's Appointments</h2>
            <Link to="/appointments" className="view-all-link">View All</Link>
          </div>
          <div className="appointments-list">
            {recentAppointments.filter(apt => apt.status === 'confirmed').length > 0 ? (
              recentAppointments
                .filter(apt => apt.status === 'confirmed')
                .slice(0, 3)
                .map((appointment) => (
                  <div key={appointment.id} className="appointment-item">
                    <div className="appointment-info">
                      <h4>{appointment.patient_name}</h4>
                      <p><strong>Reason:</strong> {appointment.reason}</p>
                      <p><strong>Time:</strong> {appointment.appointment_time}</p>
                    </div>
                    <div className={`status-badge status-${appointment.status}`}>
                      {appointment.status}
                    </div>
                  </div>
                ))
            ) : (
              <p className="no-data">No confirmed appointments for today</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
