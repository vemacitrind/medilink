import React, { useState, useEffect } from 'react';
import axios from 'axios';

const HospitalFinder = () => {
  const [hospitals, setHospitals] = useState([]);
  const [filteredHospitals, setFilteredHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showEmergencyOnly, setShowEmergencyOnly] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHospitals();
  }, []);

  useEffect(() => {
    filterHospitals();
  }, [hospitals, searchTerm, showEmergencyOnly]);

  const fetchHospitals = async () => {
    try {
      const response = await axios.get('/api/hospitals/');
      setHospitals(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      setError('Failed to load hospitals. Please try again.');
      setHospitals([]);
    } finally {
      setLoading(false);
    }
  };

  const filterHospitals = () => {
    let filtered = hospitals;

    if (searchTerm) {
      filtered = filtered.filter(hospital =>
        hospital.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hospital.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (hospital.services && hospital.services.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (showEmergencyOnly) {
      filtered = filtered.filter(hospital => hospital.emergency_services);
    }

    setFilteredHospitals(filtered);
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          
          try {
            const response = await axios.get('/api/hospitals/nearby/', {
              params: {
                lat: location.lat,
                lng: location.lng,
                radius: 10
              }
            });
            setFilteredHospitals(response.data);
            alert('Showing nearby hospitals based on your location!');
          } catch (error) {
            console.error('Error fetching nearby hospitals:', error);
            alert('Found your location but failed to get nearby hospitals. Showing all hospitals.');
          } finally {
            setLocationLoading(false);
          }
        },
        (error) => {
          setLocationLoading(false);
          alert('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      setLocationLoading(false);
      alert('Geolocation is not supported by this browser.');
    }
  };

  const callHospital = (phone) => {
    window.open(`tel:${phone}`);
  };

  const getDirections = (address) => {
    const encodedAddress = encodeURIComponent(address);
    window.open(`https://maps.google.com/?q=${encodedAddress}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Hospitals Near You</h1>
        <p className="text-gray-600">Locate the best healthcare facilities in your area</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <span className="text-red-400 mr-3">⚠️</span>
            <div>
              <p className="text-red-800">{error}</p>
              <button 
                onClick={fetchHospitals}
                className="text-red-600 hover:text-red-800 underline text-sm mt-1"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">🔍</span>
            </div>
            <input
              type="text"
              placeholder="Search hospitals by name, location, or services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filter Options */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={showEmergencyOnly}
                onChange={(e) => setShowEmergencyOnly(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-gray-700 font-medium">Emergency Services Only</span>
            </label>

            <button 
              onClick={getCurrentLocation}
              disabled={locationLoading}
              className={`bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                locationLoading ? 'animate-pulse' : ''
              }`}
            >
              {locationLoading ? '📍 Finding...' : '📍 Find Nearby'}
            </button>
          </div>
        </div>
      </div>

      {/* Hospitals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredHospitals.length > 0 ? (
          filteredHospitals.map((hospital) => (
            <div key={hospital.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6">
                {/* Hospital Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{hospital.name}</h3>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-yellow-400">⭐⭐⭐⭐⭐</span>
                      <span className="text-gray-600 text-sm">4.5 (200+ reviews)</span>
                    </div>
                  </div>
                  {hospital.emergency_services && (
                    <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-medium animate-pulse">
                      🚨 Emergency
                    </div>
                  )}
                </div>

                {/* Hospital Details */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-start space-x-3">
                    <span className="text-gray-400 mt-1">📍</span>
                    <span className="text-gray-700 text-sm">{hospital.address}</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-gray-400">📞</span>
                    <span className="text-gray-700 text-sm">{hospital.phone}</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-gray-400">✉️</span>
                    <span className="text-gray-700 text-sm">{hospital.email}</span>
                  </div>

                  {hospital.description && (
                    <div className="flex items-start space-x-3">
                      <span className="text-gray-400 mt-1">ℹ️</span>
                      <span className="text-gray-700 text-sm">{hospital.description}</span>
                    </div>
                  )}

                  {hospital.distance && (
                    <div className="flex items-center space-x-3">
                      <span className="text-gray-400">📏</span>
                      <span className="text-gray-700 text-sm font-medium">{hospital.distance} km away</span>
                    </div>
                  )}
                </div>

                {/* Services */}
                {hospital.services && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Services:</h4>
                    <div className="flex flex-wrap gap-2">
                      {hospital.services.split(',').slice(0, 3).map((service, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                          {service.trim()}
                        </span>
                      ))}
                      {hospital.services.split(',').length > 3 && (
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                          +{hospital.services.split(',').length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button 
                    onClick={() => callHospital(hospital.phone)}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    📞 Call Now
                  </button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => getDirections(hospital.address)}
                      className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      🗺️ Directions
                    </button>
                    <button className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
                      ℹ️ More Info
                    </button>
                  </div>
                </div>

                {/* Emergency Info */}
                {hospital.emergency_services && (
                  <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-start space-x-3">
                      <div className="text-red-500 mt-1">🚨</div>
                      <div>
                        <p className="text-red-800 font-medium text-sm">24/7 Emergency Services Available</p>
                        <p className="text-red-700 text-xs mt-1">Immediate medical attention for critical cases</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-6xl mb-4">🏥</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No hospitals found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || showEmergencyOnly 
                ? 'Try adjusting your search criteria' 
                : 'No hospitals available in the system'
              }
            </p>
            {(searchTerm || showEmergencyOnly) && (
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setShowEmergencyOnly(false);
                }}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Show All Hospitals
              </button>
            )}
          </div>
        )}
      </div>

      {/* Emergency Contacts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-center space-x-3">
            <div className="text-2xl">🚨</div>
            <h3 className="text-xl font-semibold text-gray-900">Emergency Contacts</h3>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
              <div className="text-sm font-medium text-gray-600 mb-2">Emergency Services:</div>
              <a href="tel:911" className="text-2xl font-bold text-red-600 hover:text-red-800 transition-colors">
                911
              </a>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors">
              <div className="text-sm font-medium text-gray-600 mb-2">Poison Control:</div>
              <a href="tel:1-800-222-1222" className="text-lg font-bold text-yellow-600 hover:text-yellow-800 transition-colors">
                1-800-222-1222
              </a>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <div className="text-sm font-medium text-gray-600 mb-2">Mental Health Crisis:</div>
              <a href="tel:988" className="text-2xl font-bold text-blue-600 hover:text-blue-800 transition-colors">
                988
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalFinder;
