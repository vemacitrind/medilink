import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './PatientNavbar.css';

const PatientNavbar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'home', label: 'Dashboard', icon: '🏠' },
    { id: 'doctors', label: 'Find Doctors', icon: '👨‍⚕️' },
    { id: 'appointments', label: 'My Appointments', icon: '📅' },
    { id: 'ai-chat', label: 'AI Assistant', icon: '🤖' },
    { id: 'doctor-chat', label: 'Chat with Doctors', icon: '💬' },
    { id: 'hospitals', label: 'Hospitals', icon: '🏥' }
  ];

  return (
    <nav className="patient-navbar">
      <div className="navbar-header">
        <div className="logo">
          <span className="logo-icon">🏥</span>
          <span className="logo-text">MedSystem</span>
        </div>
        <div className="user-info">
          <div className="user-avatar">
            {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
          </div>
          <div className="user-details">
            <span className="user-name">{user?.first_name} {user?.last_name}</span>
            <span className="user-type">Patient</span>
          </div>
        </div>
      </div>

      <div className="nav-items">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="navbar-footer">
        <button onClick={logout} className="logout-btn">
          <span className="nav-icon">🚪</span>
          <span className="nav-label">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default PatientNavbar;
