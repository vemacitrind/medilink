import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);

  const [hospitalData, setHospitalData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    emergency_contact: '',
    specialties: '',
    latitude: '',
    longitude: ''
  });

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/hospitals/');
      setHospitals(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      setError('Failed to load hospitals');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setHospitalData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingHospital) {
        await axios.put(`/api/hospitals/${editingHospital.id}/update/`, hospitalData);
        setSuccess('Hospital updated successfully!');
      } else {
        await axios.post('/api/hospitals/create/', hospitalData);
        setSuccess('Hospital added successfully!');
      }

      // Reset form and close modal
      setHospitalData({
        name: '',
        address: '',
        phone: '',
        email: '',
        website: '',
        emergency_contact: '',
        specialties: '',
        latitude: '',
        longitude: ''
      });
      setShowAddModal(false);
      setEditingHospital(null);
      
      // Refresh hospitals list
      fetchHospitals();
    } catch (error) {
      console.error('Error saving hospital:', error);
      setError(error.response?.data?.detail || 'Failed to save hospital');
    }
  };

  const handleEdit = (hospital) => {
    setHospitalData({
      name: hospital.name || '',
      address: hospital.address || '',
      phone: hospital.phone || '',
      email: hospital.email || '',
      website: hospital.website || '',
      emergency_contact: hospital.emergency_contact || '',
      specialties: hospital.specialties || '',
      latitude: hospital.latitude || '',
      longitude: hospital.longitude || ''
    });
    setEditingHospital(hospital);
    setShowAddModal(true);
  };

  const handleDelete = async (hospitalId) => {
    if (!window.confirm('Are you sure you want to delete this hospital?')) {
      return;
    }

    try {
      await axios.delete(`/api/hospitals/${hospitalId}/delete/`);
      setSuccess('Hospital deleted successfully!');
      fetchHospitals();
    } catch (error) {
      console.error('Error deleting hospital:', error);
      setError('Failed to delete hospital');
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingHospital(null);
    setHospitalData({
      name: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      emergency_contact: '',
      specialties: '',
      latitude: '',
      longitude: ''
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Hospitals</h1>
          <p className="text-gray-600 mt-2">Add, edit, and manage hospital information</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Hospital
        </button>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-green-400 mr-3">✅</span>
            <p className="text-green-800">{success}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-red-400 mr-3">⚠️</span>
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Hospitals List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {hospitals.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-6xl mb-4 block">🏥</span>
            <h3 className="text-xl font-medium text-gray-900 mb-2">No hospitals found</h3>
            <p className="text-gray-500">Add your first hospital to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {hospitals.map((hospital) => (
              <div key={hospital.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {hospital.name}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <p className="flex items-center mb-1">
                          📍 {hospital.address}
                        </p>
                        <p className="flex items-center mb-1">
                          📞 {hospital.phone}
                        </p>
                        <p className="flex items-center mb-1">
                          ✉️ {hospital.email}
                        </p>
                      </div>
                      <div>
                        {hospital.website && (
                          <p className="flex items-center mb-1">
                            🌐 <a href={hospital.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{hospital.website}</a>
                          </p>
                        )}
                        {hospital.emergency_contact && (
                          <p className="flex items-center mb-1">
                            🚨 {hospital.emergency_contact}
                          </p>
                        )}
                        {hospital.specialties && (
                          <p className="flex items-center mb-1">
                            🏥 {hospital.specialties}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(hospital)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(hospital.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Hospital Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingHospital ? 'Edit Hospital' : 'Add New Hospital'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hospital Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={hospitalData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={hospitalData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <textarea
                  name="address"
                  value={hospitalData.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="2"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={hospitalData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={hospitalData.website}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emergency Contact
                  </label>
                  <input
                    type="tel"
                    name="emergency_contact"
                    value={hospitalData.emergency_contact}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Specialties
                  </label>
                  <input
                    type="text"
                    name="specialties"
                    value={hospitalData.specialties}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Cardiology, Neurology, Emergency"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    value={hospitalData.latitude}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    value={hospitalData.longitude}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingHospital ? 'Update Hospital' : 'Add Hospital'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageHospitals;
