import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DoctorProfiles = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [specializations, setSpecializations] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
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

  const handleBookAppointment = (doctor) => {
    setSelectedDoctor(doctor);
    setShowBookingModal(true);
  };

  const BookingModal = () => {
    const [bookingData, setBookingData] = useState({
      appointment_date: '',
      appointment_time: '',
      reason: ''
    });
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [bookingError, setBookingError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
      if (bookingData.appointment_date) {
        fetchAvailableSlots();
      }
    }, [bookingData.appointment_date]);

    const fetchAvailableSlots = async () => {
      setLoadingSlots(true);
      try {
        const response = await axios.get(
          `/api/appointments/doctor/${selectedDoctor.user}/availability/?date=${bookingData.appointment_date}`
        );
        setAvailableSlots(response.data.available_slots || []);
      } catch (error) {
        console.error('Error fetching available slots:', error);
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    const handleBooking = async (e) => {
      e.preventDefault();
      setSubmitting(true);
      setBookingError('');

      try {
        await axios.post('/api/appointments/create/', {
          doctor: selectedDoctor.user,
          appointment_date: bookingData.appointment_date,
          appointment_time: bookingData.appointment_time,
          reason: bookingData.reason
        });
        
        alert('Appointment booked successfully!');
        setShowBookingModal(false);
        setBookingData({
          appointment_date: '',
          appointment_time: '',
          reason: ''
        });
      } catch (error) {
        console.error('Error booking appointment:', error);
        setBookingError(
          error.response?.data?.non_field_errors?.[0] ||
          error.response?.data?.detail ||
          'Failed to book appointment. Please try again.'
        );
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                Book Appointment with Dr. {selectedDoctor?.user}
              </h3>
              <button 
                onClick={() => setShowBookingModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
          </div>
          
          {bookingError && (
            <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">{bookingError}</p>
            </div>
          )}
          
          <form onSubmit={handleBooking} className="p-6">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  value={bookingData.appointment_date}
                  onChange={(e) => setBookingData({...bookingData, appointment_date: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              {bookingData.appointment_date && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Time
                  </label>
                  {loadingSlots ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                      <span className="ml-2 text-gray-600">Loading available slots...</span>
                    </div>
                  ) : (
                    <select
                      value={bookingData.appointment_time}
                      onChange={(e) => setBookingData({...bookingData, appointment_time: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Choose time slot</option>
                      {availableSlots.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  )}
                  {!loadingSlots && availableSlots.length === 0 && bookingData.appointment_date && (
                    <p className="text-red-600 text-sm mt-2">No available slots for this date</p>
                  )}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Visit
                </label>
                <textarea
                  value={bookingData.reason}
                  onChange={(e) => setBookingData({...bookingData, reason: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  placeholder="Describe your symptoms or reason for consultation..."
                  required
                />
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Appointment Summary</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <p><strong>Doctor:</strong> Dr. {selectedDoctor?.user}</p>
                  <p><strong>Specialization:</strong> {selectedDoctor?.specialization}</p>
                  <p><strong>Fee:</strong> ${selectedDoctor?.consultation_fee}</p>
                  {bookingData.appointment_date && bookingData.appointment_time && (
                    <p><strong>Date & Time:</strong> {bookingData.appointment_date} at {bookingData.appointment_time}</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex space-x-4 mt-6 pt-6 border-t border-gray-200">
              <button 
                type="button" 
                onClick={() => setShowBookingModal(false)} 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={submitting}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                disabled={submitting || !bookingData.appointment_time}
              >
                {submitting ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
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
            onClick={fetchDoctors}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Find the Right Doctor for You</h1>
        <p className="text-gray-600">Browse through our qualified healthcare professionals</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400">🔍</span>
              </div>
              <input
                type="text"
                placeholder="Search doctors by name or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="md:w-64">
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Specializations</option>
              {specializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doctor) => (
            <div key={doctor.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6">
                {/* Doctor Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xl font-bold">
                        {doctor.user ? doctor.user.charAt(0).toUpperCase() : 'D'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        Dr. {doctor.user || 'Unknown'}
                      </h3>
                      <p className="text-blue-600 font-medium">{doctor.specialization || 'General Practice'}</p>
                      <div className="flex items-center mt-1">
                        <span className="text-yellow-400">⭐⭐⭐⭐⭐</span>
                        <span className="text-gray-600 text-sm ml-2">4.8 (120+ reviews)</span>
                      </div>
                    </div>
                  </div>
                  {doctor.is_verified && (
                    <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                      ✓ Verified
                    </div>
                  )}
                </div>

                {/* Doctor Details */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Experience:</span>
                    <span className="font-medium">{doctor.experience_years || 0} years</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Consultation Fee:</span>
                    <span className="font-medium text-green-600">${doctor.consultation_fee || 'N/A'}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">License:</span>
                    <span className="font-medium">{doctor.license_number || 'N/A'}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Available:</span>
                    <span className="font-medium">
                      {doctor.available_from || '09:00'} - {doctor.available_to || '17:00'}
                    </span>
                  </div>

                  {doctor.hospital_name && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Hospital:</span>
                      <span className="font-medium">{doctor.hospital_name}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button 
                    onClick={() => handleBookAppointment(doctor)}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    📅 Book Appointment
                  </button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
                      💬 Chat
                    </button>
                    <button className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
                      👁️ Profile
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-6xl mb-4">👨‍⚕️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No doctors found</h3>
            <p className="text-gray-600 mb-6">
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
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Show All Doctors
              </button>
            )}
          </div>
        )}
      </div>

      {showBookingModal && <BookingModal />}
    </div>
  );
};

export default DoctorProfiles;
