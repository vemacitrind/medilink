import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const MedicalReports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const reportTypes = [
    { value: 'lab_test', label: 'Lab Test', icon: '🧪' },
    { value: 'xray', label: 'X-Ray', icon: '🦴' },
    { value: 'mri', label: 'MRI', icon: '🧠' },
    { value: 'ct_scan', label: 'CT Scan', icon: '📷' },
    { value: 'prescription', label: 'Prescription', icon: '💊' },
    { value: 'diagnosis', label: 'Diagnosis', icon: '📋' },
    { value: 'other', label: 'Other', icon: '📄' }
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/medical-reports/');
      setReports(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load medical reports');
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredReports = () => {
    if (filter === 'all') return reports;
    return reports.filter(report => report.report_type === filter);
  };

  const getReportIcon = (type) => {
    const reportType = reportTypes.find(rt => rt.value === type);
    return reportType ? reportType.icon : '📄';
  };

  const getReportTypeLabel = (type) => {
    const reportType = reportTypes.find(rt => rt.value === type);
    return reportType ? reportType.label : 'Other';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const CreateReportModal = () => {
    const [formData, setFormData] = useState({
      title: '',
      report_type: 'lab_test',
      description: '',
      report_date: new Date().toISOString().split('T')[0],
      is_confidential: false
    });
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      setSubmitting(true);
      setFormError('');

      try {
        await axios.post('/api/medical-reports/create/', formData);
        setShowCreateModal(false);
        fetchReports();
        alert('Medical report created successfully!');
      } catch (error) {
        console.error('Error creating report:', error);
        setFormError(
          error.response?.data?.detail ||
          'Failed to create report. Please try again.'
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
              <h3 className="text-xl font-semibold text-gray-900">Create Medical Report</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
          </div>

          {formError && (
            <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">{formError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Blood Test Results"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Type
                </label>
                <select
                  value={formData.report_type}
                  onChange={(e) => setFormData({...formData, report_type: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {reportTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Date
                </label>
                <input
                  type="date"
                  value={formData.report_date}
                  onChange={(e) => setFormData({...formData, report_date: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  placeholder="Describe the report details, findings, or notes..."
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="confidential"
                  checked={formData.is_confidential}
                  onChange={(e) => setFormData({...formData, is_confidential: e.target.checked})}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label htmlFor="confidential" className="ml-2 text-sm text-gray-700">
                  Mark as confidential
                </label>
              </div>
            </div>

            <div className="flex space-x-4 mt-6 pt-6 border-t border-gray-200">
              <button 
                type="button" 
                onClick={() => setShowCreateModal(false)} 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={submitting}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                disabled={submitting}
              >
                {submitting ? 'Creating...' : 'Create Report'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const ReportDetailModal = () => {
    if (!selectedReport) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{getReportIcon(selectedReport.report_type)}</span>
                <h3 className="text-xl font-semibold text-gray-900">{selectedReport.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedReport(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Report Type</h4>
                <p className="text-gray-900">{getReportTypeLabel(selectedReport.report_type)}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Report Date</h4>
                <p className="text-gray-900">{formatDate(selectedReport.report_date)}</p>
              </div>
              
              {selectedReport.doctor_name && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Doctor</h4>
                  <p className="text-gray-900">Dr. {selectedReport.doctor_name}</p>
                </div>
              )}
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Created</h4>
                <p className="text-gray-900">{formatDate(selectedReport.created_at)}</p>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-500 mb-2">Description</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-900 whitespace-pre-wrap">{selectedReport.description}</p>
              </div>
            </div>

            {selectedReport.report_file && (
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Attached File</h4>
                <a 
                  href={selectedReport.report_file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <span>📎</span>
                  <span>View File</span>
                </a>
              </div>
            )}

            {selectedReport.is_confidential && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <span className="text-yellow-600">🔒</span>
                  <span className="text-yellow-800 text-sm font-medium">Confidential Report</span>
                </div>
              </div>
            )}
          </div>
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

  const filteredReports = getFilteredReports();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Medical Reports</h1>
          <p className="text-gray-600">Manage your medical documents and reports</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          📄 Add Report
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <span className="text-red-400 mr-3">⚠️</span>
            <div>
              <p className="text-red-800">{error}</p>
              <button 
                onClick={fetchReports}
                className="text-red-600 hover:text-red-800 underline text-sm mt-1"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Reports ({reports.length})
          </button>
          {reportTypes.map(type => {
            const count = reports.filter(r => r.report_type === type.value).length;
            return (
              <button
                key={type.value}
                onClick={() => setFilter(type.value)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === type.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type.icon} {type.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.length > 0 ? (
          filteredReports.map((report) => (
            <div 
              key={report.id} 
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setSelectedReport(report)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">{getReportIcon(report.report_type)}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 line-clamp-2">{report.title}</h3>
                      <p className="text-blue-600 text-sm">{getReportTypeLabel(report.report_type)}</p>
                    </div>
                  </div>
                  {report.is_confidential && (
                    <div className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                      🔒 Confidential
                    </div>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Report Date:</span>
                    <span className="text-gray-900">{formatDate(report.report_date)}</span>
                  </div>
                  
                  {report.doctor_name && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Doctor:</span>
                      <span className="text-gray-900">Dr. {report.doctor_name}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Created:</span>
                    <span className="text-gray-900">{formatDate(report.created_at)}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-gray-600 text-sm line-clamp-3">{report.description}</p>
                </div>

                {report.report_file && (
                  <div className="flex items-center space-x-2 text-blue-600 text-sm">
                    <span>📎</span>
                    <span>File attached</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {filter === 'all' ? 'No medical reports yet' : `No ${getReportTypeLabel(filter).toLowerCase()} reports`}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? 'Start by adding your first medical report'
                : `No ${getReportTypeLabel(filter).toLowerCase()} reports found. Try a different filter.`
              }
            </p>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              📄 Add Your First Report
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && <CreateReportModal />}
      {selectedReport && <ReportDetailModal />}
    </div>
  );
};

export default MedicalReports;
