import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Auth Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

// Patient Components
import PatientDashboard from './components/Patient/PatientDashboard';
import PatientHome from './components/Patient/PatientHome';
import DoctorProfiles from './components/Patient/DoctorProfiles';
import MyAppointments from './components/Patient/MyAppointments';
import AIChat from './components/Patient/AIChat';
import DoctorChat from './components/Patient/DoctorChat';
import HospitalFinder from './components/Patient/HospitalFinder';

// Doctor Components
import DoctorDashboard from './components/Doctor/DoctorDashboard';
import DoctorHome from './components/Doctor/DoctorHome';
import DoctorAppointments from './components/Doctor/DoctorAppointments';
import PatientChats from './components/Doctor/PatientChats';
import CreateReport from './components/Doctor/CreateReport';

// Admin Components
import AdminDashboard from './components/Admin/AdminDashboard';
import AdminHome from './components/Admin/AdminHome';
import ManageHospitals from './components/Admin/ManageHospitals';
import ManageUsers from './components/Admin/ManageUsers';
import SystemAnalytics from './components/Admin/SystemAnalytics';

// Shared Components
import Profile from './components/Profile/Profile';
import MedicalReports from './components/MedicalReports/MedicalReports';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={!user ? <Login /> : <Navigate to="/dashboard" />} 
      />
      <Route 
        path="/register" 
        element={!user ? <Register /> : <Navigate to="/dashboard" />} 
      />

      {/* Protected Routes */}
      <Route path="/" element={<ProtectedRoute />}>
        {/* Patient Routes */}
        {user?.user_type === 'patient' && (
          <>
            <Route path="dashboard" element={<PatientDashboard />}>
              <Route index element={<PatientHome />} />
              <Route path="doctors" element={<DoctorProfiles />} />
              <Route path="appointments" element={<MyAppointments />} />
              <Route path="ai-chat" element={<AIChat />} />
              <Route path="doctor-chat" element={<DoctorChat />} />
              <Route path="hospitals" element={<HospitalFinder />} />
              <Route path="medical-reports" element={<MedicalReports />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </>
        )}

        {/* Doctor Routes */}
        {user?.user_type === 'doctor' && (
          <>
            <Route path="dashboard" element={<DoctorDashboard />}>
              <Route index element={<DoctorHome />} />
              <Route path="appointments" element={<DoctorAppointments />} />
              <Route path="chats" element={<PatientChats />} />
              <Route path="create-report" element={<CreateReport />} />
              <Route path="medical-reports" element={<MedicalReports />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </>
        )}

        {/* Admin Routes */}
        {user?.user_type === 'admin' && (
          <>
            <Route path="dashboard" element={<AdminDashboard />}>
              <Route index element={<AdminHome />} />
              <Route path="hospitals" element={<ManageHospitals />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="analytics" element={<SystemAnalytics />} />
              <Route path="medical-reports" element={<MedicalReports />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </>
        )}
      </Route>

      {/* Redirect root to appropriate dashboard */}
      <Route 
        path="/" 
        element={
          user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
        } 
      />

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  return children;
}

export default App;
