import React, { useState, useEffect } from 'react';
import { FiFilter, FiCalendar, FiClock, FiSearch, FiDownload } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useAppointments } from '../../hooks/useAppointments.js';
import { formatDate, formatTimeSlot, getRelativeTime } from '../../utils/formatTime.js';
import { APPOINTMENT_STATUS } from '../../utils/constants.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import AppointmentCard from '../common/AppointmentCard.jsx';

const MyAppointments = () => {
  const { appointments, loading, fetchAppointments, cancelAppointment } = useAppointments();
  
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Filter appointments based on filter and search
  useEffect(() => {
    let filtered = appointments;

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(apt => apt.status === filter);
    }

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(apt =>
        apt.doctor?.name?.toLowerCase().includes(term) ||
        apt.doctor?.specialization?.toLowerCase().includes(term) ||
        apt.symptoms?.toLowerCase().includes(term) ||
        apt.notes?.toLowerCase().includes(term)
      );
    }

    // Sort by date (most recent first)
    filtered.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));

    setFilteredAppointments(filtered);
  }, [appointments, filter, searchTerm]);

  const handleCancel = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      const result = await cancelAppointment(appointmentId);
      if (result.success) {
        fetchAppointments();
      }
    }
  };

  const handleReschedule = (appointment) => {
    // Navigate to booking page with pre-filled data
    toast.info('Reschedule feature coming soon!');
  };

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
  };

  const handleCloseDetails = () => {
    setSelectedAppointment(null);
  };

  const getStatusCounts = () => {
    const counts = {
      all: appointments.length,
      pending: appointments.filter(a => a.status === 'pending').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length,
    };
    return counts;
  };

  const statusCounts = getStatusCounts();

  if (loading && appointments.length === 0) {
    return <LoadingSpinner fullScreen text="Loading appointments..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
          <p className="text-gray-600 mt-2">Manage and track your medical appointments</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center">
            <FiDownload className="mr-2 h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusCounts).map(([key, count]) => (
          <div
            key={key}
            className={`card cursor-pointer transition-all ${
              filter === key ? 'ring-2 ring-primary-500' : 'hover:shadow-md'
            }`}
            onClick={() => setFilter(key)}
          >
            <div className="flex items-center">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center mr-3 ${
                key === 'all' ? 'bg-primary-100' :
                key === 'pending' ? 'bg-yellow-100' :
                key === 'completed' ? 'bg-green-100' :
                'bg-red-100'
              }`}>
                <FiCalendar className={`h-5 w-5 ${
                  key === 'all' ? 'text-primary-600' :
                  key === 'pending' ? 'text-yellow-600' :
                  key === 'completed' ? 'text-green-600' :
                  'text-red-600'
                }`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-sm text-gray-600 capitalize">{key} Appointments</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search appointments by doctor, symptoms, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <button
                className="btn-secondary flex items-center"
                onClick={() => {/* Add filter dropdown */}}
              >
                <FiFilter className="mr-2 h-4 w-4" />
                More Filters
              </button>
            </div>
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                className={`px-3 py-2 text-sm font-medium ${
                  viewMode === 'list'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setViewMode('list')}
              >
                List
              </button>
              <button
                className={`px-3 py-2 text-sm font-medium ${
                  viewMode === 'grid'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setViewMode('grid')}
              >
                Grid
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Appointments List/Grid */}
      {filteredAppointments.length === 0 ? (
        <div className="card text-center py-12">
          <FiCalendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments found</h3>
          <p className="text-gray-600">
            {searchTerm || filter !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'You have no appointments yet. Book your first appointment!'}
          </p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="table-container">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">Doctor</th>
                <th className="table-header-cell">Date & Time</th>
                <th className="table-header-cell">Symptoms</th>
                <th className="table-header-cell">Status</th>
                <th className="table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAppointments.map((appointment) => (
                <tr key={appointment._id} className="table-row">
                  <td className="table-cell">
                    <div>
                      <div className="font-medium text-gray-900">
                        Dr. {appointment.doctor?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {appointment.doctor?.specialization}
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div>
                      <div className="font-medium text-gray-900">
                        {formatDate(appointment.appointmentDate)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {appointment.startTime} - {appointment.endTime}
                      </div>
                    </div>
                  </td>
                  <td className="table-cell max-w-xs">
                    <div className="truncate" title={appointment.symptoms}>
                      {appointment.symptoms}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${
                      appointment.status === 'pending' ? 'badge-pending' :
                      appointment.status === 'completed' ? 'badge-completed' :
                      'badge-cancelled'
                    }`}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewDetails(appointment)}
                        className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                      >
                        View
                      </button>
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleReschedule(appointment)}
                            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                          >
                            Reschedule
                          </button>
                          <button
                            onClick={() => handleCancel(appointment._id)}
                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointment={appointment}
              onAction={handleViewDetails}
              actionLabel="View Details"
              showPatient={false}
            />
          ))}
        </div>
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Appointment Details</h2>
                  <p className="text-gray-600">ID: {selectedAppointment._id}</p>
                </div>
                <button
                  onClick={handleCloseDetails}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Status and Type */}
                <div className="flex items-center space-x-4">
                  <span className={`badge ${
                    selectedAppointment.status === 'pending' ? 'badge-pending' :
                    selectedAppointment.status === 'completed' ? 'badge-completed' :
                    'badge-cancelled'
                  }`}>
                    {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                  </span>
                  <span className="text-sm text-gray-600">
                    {selectedAppointment.type || 'Consultation'}
                  </span>
                </div>

                {/* Doctor Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">Doctor Information</h3>
                  <div className="flex items-center">
                    <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-primary-600 font-semibold">
                        {selectedAppointment.doctor?.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        Dr. {selectedAppointment.doctor?.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {selectedAppointment.doctor?.specialization}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedAppointment.doctor?.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Date</h4>
                    <p className="text-gray-900">{formatDate(selectedAppointment.appointmentDate)}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Time</h4>
                    <p className="text-gray-900">
                      {selectedAppointment.startTime} - {selectedAppointment.endTime}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Duration</h4>
                    <p className="text-gray-900">30 minutes</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Location</h4>
                    <p className="text-gray-900">Main Clinic, Room 5</p>
                  </div>
                </div>

                {/* Symptoms */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Symptoms</h4>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {selectedAppointment.symptoms}
                  </p>
                </div>

                {/* Notes */}
                {selectedAppointment.notes && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Additional Notes</h4>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                      {selectedAppointment.notes}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleCloseDetails}
                    className="btn-secondary"
                  >
                    Close
                  </button>
                  {selectedAppointment.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleReschedule(selectedAppointment)}
                        className="btn-secondary"
                      >
                        Reschedule
                      </button>
                      <button
                        onClick={() => {
                          handleCancel(selectedAppointment._id);
                          handleCloseDetails();
                        }}
                        className="btn-danger"
                      >
                        Cancel Appointment
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;