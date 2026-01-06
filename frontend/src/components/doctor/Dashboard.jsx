import React, { useState, useEffect } from 'react';
import { FiCalendar, FiUsers, FiClock, FiAlertCircle, FiTrendingUp } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useAppointments } from '../../hooks/useAppointments.js';
import { formatDate, formatTimeSlot, getRelativeTime } from '../../utils/formatTime.js';
import StatsCard from '../common/StatsCard.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';

const DoctorDashboard = () => {
  const { appointments, loading, stats, fetchAppointments, updateAppointment } = useAppointments();
  
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [updatingStatus, setUpdatingStatus] = useState({});

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    
    const todayApps = appointments.filter(apt => 
      apt.appointmentDate.split('T')[0] === today && 
      apt.status === 'pending'
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));

    const upcomingApps = appointments.filter(apt => 
      new Date(apt.appointmentDate) > new Date() && 
      apt.status === 'pending'
    ).sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))
     .slice(0, 5);

    setTodayAppointments(todayApps);
    setUpcomingAppointments(upcomingApps);
  }, [appointments]);

  const handleStatusUpdate = async (appointmentId, status) => {
    setUpdatingStatus(prev => ({ ...prev, [appointmentId]: true }));
    
    try {
      const result = await updateAppointment(appointmentId, { status });
      
      if (result.success) {
        toast.success(`Appointment marked as ${status}`);
        fetchAppointments();
      }
    } catch (error) {
      toast.error('Failed to update appointment status');
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [appointmentId]: false }));
    }
  };

  const getTodayStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayApps = appointments.filter(apt => apt.appointmentDate.split('T')[0] === today);
    
    return {
      total: todayApps.length,
      pending: todayApps.filter(a => a.status === 'pending').length,
      completed: todayApps.filter(a => a.status === 'completed').length,
      cancelled: todayApps.filter(a => a.status === 'cancelled').length,
    };
  };

  const todayStats = getTodayStats();

  if (loading && appointments.length === 0) {
    return <LoadingSpinner fullScreen text="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Doctor Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! {todayStats.total > 0 
            ? `You have ${todayStats.total} appointments today` 
            : 'No appointments scheduled for today'}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Today's Appointments"
          value={todayStats.total}
          icon="calendar"
          color="primary"
        />
        <StatsCard
          title="Pending Review"
          value={stats.pending}
          icon="clock"
          color="orange"
        />
        <StatsCard
          title="Total Patients"
          value={new Set(appointments.map(a => a.patient?._id)).size}
          icon="users"
          color="blue"
        />
        <StatsCard
          title="Completion Rate"
          value={`${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`}
          icon="trending"
          color="green"
        />
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Today's Schedule</h2>
                <p className="text-gray-600 mt-1">
                  {formatDate(new Date().toISOString())}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">
                  {todayStats.pending} pending
                </span>
                <span className="h-2 w-2 bg-green-500 rounded-full"></span>
              </div>
            </div>

            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <FiCalendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments today</h3>
                <p className="text-gray-600">Enjoy your day!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className="badge badge-pending">Pending</span>
                          <span className="ml-2 text-sm font-medium text-gray-700">
                            {appointment.startTime} - {appointment.endTime}
                          </span>
                        </div>
                        
                        <div className="mb-3">
                          <h3 className="font-semibold text-gray-900">
                            {appointment.patient?.name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            📞 {appointment.patient?.phone} • ✉️ {appointment.patient?.email}
                          </p>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Symptoms:</h4>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {appointment.symptoms}
                          </p>
                        </div>

                        {appointment.notes && (
                          <div className="mt-2">
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Notes:</h4>
                            <p className="text-sm text-gray-600 line-clamp-1">
                              {appointment.notes}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="ml-4 flex flex-col space-y-2">
                        <button
                          onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                          disabled={updatingStatus[appointment._id]}
                          className="btn-primary text-sm px-3 py-1.5"
                        >
                          {updatingStatus[appointment._id] ? (
                            <LoadingSpinner size="sm" text="" />
                          ) : (
                            'Mark Complete'
                          )}
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(appointment._id, 'cancelled')}
                          disabled={updatingStatus[appointment._id]}
                          className="btn-danger text-sm px-3 py-1.5"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Appointments */}
          {upcomingAppointments.length > 0 && (
            <div className="card mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Upcoming Appointments</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Patient
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Symptoms
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {upcomingAppointments.map((appointment) => (
                      <tr key={appointment._id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">
                            {appointment.patient?.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {appointment.patient?.phone}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(appointment.appointmentDate)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {appointment.startTime} - {appointment.endTime}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {appointment.symptoms}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                            className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                          >
                            Complete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button className="w-full btn-primary">
                View All Appointments
              </button>
              <button className="w-full btn-secondary">
                Patient Records
              </button>
              <button className="w-full btn-secondary">
                Schedule Time Off
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Appointment Statistics</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Pending</span>
                  <span className="font-medium">{stats.pending}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-500" 
                    style={{ width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-medium">{stats.completed}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-500" 
                    style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Cancelled</span>
                  <span className="font-medium">{stats.cancelled}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-500" 
                    style={{ width: `${stats.total > 0 ? (stats.cancelled / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {appointments
                .filter(a => a.status === 'completed')
                .slice(0, 3)
                .map((appointment) => (
                  <div key={appointment._id} className="flex items-start">
                    <div className="flex-shrink-0 h-2 w-2 mt-2 bg-green-500 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        {appointment.patient?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Completed appointment • {getRelativeTime(appointment.appointmentDate)}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Alerts */}
          <div className="card bg-yellow-50 border-yellow-200">
            <div className="flex items-start">
              <FiAlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2" />
              <div>
                <h3 className="font-medium text-yellow-800">Reminder</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  Update patient notes after each appointment for accurate records.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;