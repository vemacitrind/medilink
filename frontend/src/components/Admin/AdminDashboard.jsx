import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import '../Patient/Dashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    appointments: { total: 0, pending: 0, confirmed: 0, completed: 0 },
    reports: { total_reports: 0, recent_reports: [] },
    hospitals: 0,
    users: { patients: 0, doctors: 0 }
  });
  const [recentActivity, setRecentActivity] = useState([]);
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
        reports: reportStats.data,
        hospitals: 0, // You can add hospital count API
        users: { patients: 0, doctors: 0 } // You can add user count API
      });
      setRecentActivity(appointments.data.slice(0, 10));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>System overview and management</p>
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
          <div className="stat-icon">🏥</div>
          <div className="stat-content">
            <h3>{stats.hospitals}</h3>
            <p>Registered Hospitals</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div className="stat-content">
            <h3>{stats.users.doctors}</h3>
            <p>Active Doctors</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{stats.users.patients}</h3>
            <p>Registered Patients</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Management Tools</h2>
          </div>
          <div className="quick-actions">
            <Link to="/hospitals" className="action-card">
              <div className="action-icon">🏥</div>
              <h3>Manage Hospitals</h3>
              <p>Add, edit, and manage hospitals</p>
            </Link>
            
            <div className="action-card" onClick={() => alert('User management coming soon!')}>
              <div className="action-icon">👥</div>
              <h3>Manage Users</h3>
              <p>Manage doctors and patients</p>
            </div>
            
            <Link to="/appointments" className="action-card">
              <div className="action-icon">📊</div>
              <h3>View Reports</h3>
              <p>System analytics and reports</p>
            </Link>
            
            <div className="action-card" onClick={() => alert('Settings coming soon!')}>
              <div className="action-icon">⚙️</div>
              <h3>System Settings</h3>
              <p>Configure system parameters</p>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Appointment Overview</h2>
          </div>
          <div className="admin-stats-grid">
            <div className="admin-stat-item">
              <h4>Pending Appointments</h4>
              <div className="stat-number pending">{stats.appointments.pending}</div>
            </div>
            <div className="admin-stat-item">
              <h4>Confirmed Appointments</h4>
              <div className="stat-number confirmed">{stats.appointments.confirmed}</div>
            </div>
            <div className="admin-stat-item">
              <h4>Completed Appointments</h4>
              <div className="stat-number completed">{stats.appointments.completed}</div>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Activity</h2>
            <Link to="/appointments" className="view-all-link">View All</Link>
          </div>
          <div className="activity-list">
            {recentActivity.length > 0 ? (
              recentActivity.map((appointment) => (
                <div key={appointment.id} className="activity-item">
                  <div className="activity-info">
                    <h4>Appointment: {appointment.patient_name} → Dr. {appointment.doctor_name}</h4>
                    <p>{appointment.appointment_date} at {appointment.appointment_time}</p>
                    <p><strong>Reason:</strong> {appointment.reason}</p>
                  </div>
                  <div className={`status-badge status-${appointment.status}`}>
                    {appointment.status}
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
