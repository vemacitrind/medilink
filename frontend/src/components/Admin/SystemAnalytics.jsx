import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SystemAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    userGrowth: [],
    appointmentStats: {},
    hospitalStats: {},
    revenueStats: {},
    systemHealth: {}
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('30'); // days

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // In a real app, these would be separate API calls
      const [
        appointmentsResponse,
        hospitalsResponse,
        reportsResponse
      ] = await Promise.all([
        axios.get('/api/appointments/stats/'),
        axios.get('/api/hospitals/'),
        axios.get('/api/medical-reports/statistics/')
      ]);

      // Mock analytics data
      setAnalytics({
        userGrowth: [
          { date: '2024-01-01', patients: 10, doctors: 2, total: 12 },
          { date: '2024-01-15', patients: 25, doctors: 5, total: 30 },
          { date: '2024-02-01', patients: 45, doctors: 8, total: 53 },
          { date: '2024-02-15', patients: 70, doctors: 12, total: 82 },
          { date: '2024-03-01', patients: 95, doctors: 15, total: 110 }
        ],
        appointmentStats: {
          total: appointmentsResponse.data.total_appointments || 0,
          completed: appointmentsResponse.data.completed_appointments || 0,
          pending: appointmentsResponse.data.pending_appointments || 0,
          cancelled: appointmentsResponse.data.cancelled_appointments || 0,
          completion_rate: 85.5,
          average_per_day: 12.3
        },
        hospitalStats: {
          total: hospitalsResponse.data.length || 0,
          active: hospitalsResponse.data.length || 0,
          average_distance: 5.2,
          most_popular: 'City General Hospital'
        },
        revenueStats: {
          total_revenue: 125000,
          monthly_growth: 15.2,
          average_consultation_fee: 150,
          top_earning_doctor: 'Dr. Jane Smith'
        },
        systemHealth: {
          uptime: 99.8,
          response_time: 245,
          error_rate: 0.2,
          active_sessions: 156
        }
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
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
          <h1 className="text-3xl font-bold text-gray-900">System Analytics</h1>
          <p className="text-gray-600 mt-2">Comprehensive system performance and usage analytics</p>
        </div>
        <div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-red-400 mr-3">⚠️</span>
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">System Uptime</p>
              <p className="text-3xl font-bold text-green-600">{formatPercentage(analytics.systemHealth.uptime)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <span className="text-2xl">⚡</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Sessions</p>
              <p className="text-3xl font-bold text-blue-600">{analytics.systemHealth.active_sessions}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <span className="text-2xl">👥</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Response Time</p>
              <p className="text-3xl font-bold text-yellow-600">{analytics.systemHealth.response_time}ms</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <span className="text-2xl">⚡</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Error Rate</p>
              <p className="text-3xl font-bold text-red-600">{formatPercentage(analytics.systemHealth.error_rate)}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <span className="text-2xl">⚠️</span>
            </div>
          </div>
        </div>
      </div>

      {/* User Growth Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">User Growth Over Time</h2>
        <div className="space-y-4">
          {analytics.userGrowth.map((data, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-600 w-20">
                  {new Date(data.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <div className="flex space-x-6">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-sm text-gray-600">Patients: {data.patients}</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm text-gray-600">Doctors: {data.doctors}</span>
                  </div>
                </div>
              </div>
              <span className="text-lg font-bold text-gray-900">{data.total}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Appointment Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Appointment Statistics</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Appointments</span>
              <span className="font-bold text-gray-900">{analytics.appointmentStats.total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Completed</span>
              <span className="font-bold text-green-600">{analytics.appointmentStats.completed}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pending</span>
              <span className="font-bold text-yellow-600">{analytics.appointmentStats.pending}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Cancelled</span>
              <span className="font-bold text-red-600">{analytics.appointmentStats.cancelled}</span>
            </div>
            <hr className="my-3" />
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Completion Rate</span>
              <span className="font-bold text-blue-600">{formatPercentage(analytics.appointmentStats.completion_rate)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average per Day</span>
              <span className="font-bold text-purple-600">{analytics.appointmentStats.average_per_day}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Revenue Analytics</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Revenue</span>
              <span className="font-bold text-green-600">{formatCurrency(analytics.revenueStats.total_revenue)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Monthly Growth</span>
              <span className="font-bold text-blue-600">+{formatPercentage(analytics.revenueStats.monthly_growth)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avg. Consultation Fee</span>
              <span className="font-bold text-purple-600">{formatCurrency(analytics.revenueStats.average_consultation_fee)}</span>
            </div>
            <hr className="my-3" />
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Top Earning Doctor</span>
              <span className="font-bold text-gray-900">{analytics.revenueStats.top_earning_doctor}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hospital Analytics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Hospital Network</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{analytics.hospitalStats.total}</p>
            <p className="text-sm text-gray-600">Total Hospitals</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{analytics.hospitalStats.active}</p>
            <p className="text-sm text-gray-600">Active Hospitals</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">{analytics.hospitalStats.average_distance}km</p>
            <p className="text-sm text-gray-600">Avg. Distance</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-yellow-600">{analytics.hospitalStats.most_popular}</p>
            <p className="text-sm text-gray-600">Most Popular</p>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Export Reports</h2>
        <div className="flex flex-wrap gap-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            📊 Export Analytics Report
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
            👥 Export User Report
          </button>
          <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
            📅 Export Appointment Report
          </button>
          <button className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors">
            💰 Export Revenue Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemAnalytics;
