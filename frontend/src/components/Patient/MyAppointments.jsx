import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [appointments, activeFilter]);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/appointments/');
      setAppointments(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to load appointments. Please try again.');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    if (activeFilter === 'all') {
      setFilteredAppointments(appointments);
    } else {
      setFilteredAppointments(appointments.filter(apt => apt.status === activeFilter));
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    const confirmMessage = status === 'cancelled' 
      ? 'Are you sure you want to cancel this appointment?' 
      : `Are you sure you want to mark this appointment as ${status}?`;
      
    if (window.confirm(confirmMessage)) {
      try {
        await axios.put(`/api/appointments/${appointmentId}/update/`, { status });
        fetchAppointments();
        alert(`Appointment ${status} successfully`);
      } catch (error) {
        console.error('Error updating appointment:', error);
        alert(
          error.response?.data?.detail ||
          error.response?.data?.non_field_errors?.[0] ||
          'Failed to update appointment'
        );
      }
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      confirmed: '✅',
      completed: '🎉',
      cancelled: '❌'
    };
    return icons[status] || '📅';
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isUpcoming = (date, time) => {
    const appointmentDateTime = new Date(`${date} ${time}`);
    return appointmentDateTime > new Date();
  };

  const getAppointmentCounts = () => {
    return {
      all: appointments.length,
      pending: appointments.filter(a => a.status === 'pending').length,
      confirmed: appointments.filter(a => a.status === 'confirmed').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-600 mb-4">⚠️</div>
          <p className="text-red-800 mb-4">{error}</p>
          <button 
            onClick={fetchAppointments}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const counts = getAppointmentCounts();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Appointments</h1>
        <p className="text-gray-600">Manage and track all your medical appointments</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {[
            { key: 'all', label: `All (${counts.all})` },
            { key: 'pending', label: `Pending (${counts.pending})` },
            { key: 'confirmed', label: `Confirmed (${counts.confirmed})` },
            { key: 'completed', label: `Completed (${counts.completed})` },
            { key: 'cancelled', label: `Cancelled (${counts.cancelled})` }
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeFilter === filter.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-6">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <div key={appointment.id} className={`bg-white rounded-xl shadow-sm border-l-4 ${
              appointment.status === 'pending' ? 'border-l-yellow-400' :
              appointment.status === 'confirmed' ? 'border-l-green-400' :
              appointment.status === 'completed' ? 'border-l-blue-400' :
              'border-l-red-400'
            } hover:shadow-md transition-shadow`}>
              <div className="p-6">
                {/* Appointment Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {appointment.doctor_name ? appointment.doctor_name.charAt(0) : 'D'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        Dr. {appointment.doctor_name || 'Unknown'}
                      </h3>
                      <p className="text-blue-600 font-medium">
                        {appointment.doctor_specialization || 'General Practice'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getStatusBadgeClass(appointment.status)}`}>
                      <span>{getStatusIcon(appointment.status)}</span>
                      <span className="capitalize">{appointment.status}</span>
                    </span>
                    {isUpcoming(appointment.appointment_date, appointment.appointment_time) && 
                     appointment.status === 'confirmed' && (
                      <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium animate-pulse">
                        🔔 Upcoming
                      </span>
                    )}
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">📅</span>
                      <span className="text-sm font-medium text-gray-600">Date & Time</span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {formatDate(appointment.appointment_date)}
                    </p>
                    <p className="text-gray-600">at {appointment.appointment_time}</p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">📝</span>
                      <span className="text-sm font-medium text-gray-600">Reason</span>
                    </div>
                    <p className="text-gray-900">{appointment.reason}</p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">🕒</span>
                      <span className="text-sm font-medium text-gray-600">Booked On</span>
                    </div>
                    <p className="text-gray-900">
                      {new Date(appointment.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {appointment.notes && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-lg">📋</span>
                        <span className="text-sm font-medium text-gray-600">Doctor's Notes</span>
                      </div>
                      <p className="text-gray-900">{appointment.notes}</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 justify-end">
                  {appointment.status === 'pending' && (
                    <button 
                      onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Cancel Appointment
                    </button>
                  )}
                  
                  {appointment.status === 'confirmed' && isUpcoming(appointment.appointment_date, appointment.appointment_time) && (
                    <>
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        💬 Chat with Doctor
                      </button>
                      <button 
                        onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                        className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  
                  {appointment.status === 'completed' && (
                    <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                      📋 View Report
                    </button>
                  )}
                  
                  <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                    📄 View Details
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No appointments found</h3>
            <p className="text-gray-600 mb-6">
              {activeFilter === 'all' 
                ? "You haven't booked any appointments yet." 
                : `No ${activeFilter} appointments found.`
              }
            </p>
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              📝 Book New Appointment
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointments;
