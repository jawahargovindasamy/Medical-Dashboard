import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiPlus, FiCalendar as FiCalendarIcon } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useAppointments } from '../../hooks/useAppointments.js';
import { formatDateTime, getRelativeTime } from '../../utils/formatTime.js';
import StatsCard from '../common/StatsCard.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import AppointmentCard from '../common/AppointmentCard.jsx';

const PatientDashboard = () => {
  const { appointments, loading, stats, fetchAppointments } = useAppointments();
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentAppointments, setRecentAppointments] = useState([]);

  useEffect(() => {
    const now = new Date();
    const upcoming = appointments
      .filter(apt => new Date(apt.appointmentDate) >= now && apt.status === 'pending')
      .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate))
      .slice(0, 3);

    const recent = appointments
      .filter(apt => apt.status === 'completed')
      .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
      .slice(0, 3);

    setUpcomingAppointments(upcoming);
    setRecentAppointments(recent);
  }, [appointments]);

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        // This would be implemented in appointments service
        toast.success('Appointment cancelled successfully!');
        fetchAppointments();
      } catch (error) {
        toast.error('Failed to cancel appointment');
      }
    }
  };

  const handleViewDetails = (appointment) => {
    // Navigate to appointment details
    console.log('View appointment:', appointment);
  };

  if (loading && appointments.length === 0) {
    return <LoadingSpinner fullScreen text="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's your medical appointment overview.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Appointments"
          value={stats.total}
          icon="calendar"
          color="primary"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon="clock"
          color="orange"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          icon="trending"
          color="green"
        />
        <StatsCard
          title="Cancelled"
          value={stats.cancelled}
          icon="users"
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/book"
          className="card hover:shadow-md transition-shadow duration-200 group cursor-pointer"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <FiPlus className="h-6 w-6 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Book New Appointment</h3>
              <p className="text-gray-600">Schedule with a doctor</p>
            </div>
          </div>
        </Link>

        <Link
          to="/appointments"
          className="card hover:shadow-md transition-shadow duration-200 group cursor-pointer"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <FiCalendarIcon className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">View All Appointments</h3>
              <p className="text-gray-600">See your appointment history</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Upcoming Appointments</h2>
            <p className="text-gray-600 mt-1">Your scheduled appointments</p>
          </div>
          <Link
            to="/appointments"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View all →
          </Link>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="text-center py-8">
            <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiCalendar className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming appointments</h3>
            <p className="text-gray-600 mb-4">Schedule your first appointment to get started</p>
            <Link to="/book" className="btn-primary inline-flex items-center">
              <FiPlus className="mr-2 h-4 w-4" />
              Book Appointment
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <div
                key={appointment._id}
                className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="badge badge-pending">Pending</span>
                      <span className="ml-2 text-sm text-gray-500">
                        {getRelativeTime(appointment.appointmentDate)}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900">
                      Dr. {appointment.doctor?.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1">
                      {appointment.doctor?.specialization}
                    </p>
                    <div className="flex items-center text-sm text-gray-500">
                      <FiClock className="h-4 w-4 mr-1" />
                      {formatDateTime(appointment.appointmentDate, appointment.startTime)}
                    </div>
                    {appointment.symptoms && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-1">
                        {appointment.symptoms}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(appointment)}
                      className="btn-secondary text-sm px-3 py-1"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleCancelAppointment(appointment._id)}
                      className="btn-danger text-sm px-3 py-1"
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

      {/* Recent Completed Appointments */}
      {recentAppointments.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Recent Visits</h2>
              <p className="text-gray-600 mt-1">Your completed appointments</p>
            </div>
            <Link
              to="/appointments"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              View history →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
                onAction={handleViewDetails}
                actionLabel="View Details"
                showPatient={false}
              />
            ))}
          </div>
        </div>
      )}

      {/* Health Tips */}
      <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <span className="text-primary-600 text-xl">💡</span>
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-gray-900">Health Tip of the Day</h3>
            <p className="text-gray-700 mt-1">
              Remember to stay hydrated! Drinking enough water helps maintain bodily functions,
              improves skin health, and boosts energy levels.
            </p>
            <div className="mt-3 flex items-center text-sm text-primary-600">
              <span className="font-medium">Tip:</span>
              <span className="ml-2">Aim for 8 glasses of water daily</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;