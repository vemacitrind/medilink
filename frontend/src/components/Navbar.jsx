import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getNavItems = () => {
    const commonItems = [
      { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
      { path: '/profile', label: 'Profile', icon: '👤' }
    ];

    switch (user?.user_type) {
      case 'patient':
        return [
          ...commonItems,
          { path: '/doctors', label: 'Find Doctors', icon: '👨‍⚕️' },
          { path: '/appointments', label: 'Appointments', icon: '📅' },
          { path: '/hospitals', label: 'Hospitals', icon: '🏥' },
          { path: '/chat', label: 'Chat', icon: '💬' },
          { path: '/medical-reports', label: 'Medical Reports', icon: '📋' }
        ];
      case 'doctor':
        return [
          ...commonItems,
          { path: '/appointments', label: 'Appointments', icon: '📅' },
          { path: '/chat', label: 'Chat', icon: '💬' },
          { path: '/medical-reports', label: 'Reports', icon: '📋' }
        ];
      case 'admin':
        return [
          ...commonItems,
          { path: '/hospitals', label: 'Manage Hospitals', icon: '🏥' },
          { path: '/appointments', label: 'All Appointments', icon: '📅' },
          { path: '/medical-reports', label: 'All Reports', icon: '📋' }
        ];
      default:
        return commonItems;
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-header">
        <h2>Medical System</h2>
        <div className="user-info">
          <span>{user?.first_name} {user?.last_name}</span>
          <span className="user-type">{user?.user_type}</span>
        </div>
      </div>
      
      <ul className="nav-items">
        {getNavItems().map((item) => (
          <li key={item.path}>
            <Link 
              to={item.path} 
              className={location.pathname === item.path ? 'active' : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      
      <div className="navbar-footer">
        <button onClick={logout} className="logout-btn">
          <span className="nav-icon">🚪</span>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
