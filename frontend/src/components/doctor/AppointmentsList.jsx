import React, { useState, useEffect } from 'react';
import { FiCalendar, FiFilter, FiSearch, FiDownload, FiEye } from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import { toast } from 'react-hot-toast';
import { useAppointments } from '../../hooks/useAppointments.js';
import { formatDate, formatTimeSlot } from '../../utils/formatTime.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';

const DoctorAppointmentsList = () => {
  const { appointments, loading, fetchAppointments, updateAppointment } = useAppointments();
  
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [updatingStatus, setUpdatingStatus] = useState({});

  // Filter appointments
  useEffect(() => {
    let filtered = appointments;

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(apt => apt.status === filter);
    }

    // Apply date filter
    if (selectedDate) {
      const selectedDateStr = selectedDate.toISOString().split('T')[0];
      filtered = filtered.filter(apt => 
        apt.appointmentDate.split('T')[0] === selectedDateStr
      );
    }

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(apt =>
        apt.patient?.name?.toLowerCase().includes(term) ||
        apt.patient?.phone?.toLowerCase().includes(term) ||
        apt.symptoms?.toLowerCase().includes(term) ||
        apt.notes?.toLowerCase().includes(term)
      );
    }

    // Sort by date (most recent first)
    filtered.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));

    setFilteredAppointments(filtered);
  }, [appointments, filter, selectedDate, searchTerm]);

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
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600 mt-2">Manage all patient appointments</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center">
            <FiDownload className="mr-2 h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status ({statusCounts.all})</option>
              <option value="pending">Pending ({statusCounts.pending})</option>
              <option value="completed">Completed ({statusCounts.completed})</option>
              <option value="cancelled">Cancelled ({statusCounts.cancelled})</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <DatePicker
              selected={selectedDate}
              onChange={setSelectedDate}
              placeholderText="Filter by date"
              className="input-field"
              isClearable
            />
          </div>

          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by patient name, phone, or symptoms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
        </div>

        {/* View Toggle */}
        <div className="mt-4 flex justify-end">
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              className={`px-4 py-2 text-sm font-medium flex items-center ${
                viewMode === 'list'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('list')}
            >
              <FiFilter className="mr-2 h-4 w-4" />
              List View
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium flex items-center ${
                viewMode === 'calendar'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('calendar')}
            >
              <FiCalendar className="mr-2 h-4 w-4" />
              Calendar View
            </button>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      {filteredAppointments.length === 0 ? (
        <div className="card text-center py-12">
          <FiCalendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments found</h3>
          <p className="text-gray-600">
            {searchTerm || filter !== 'all' || selectedDate
              ? 'Try adjusting your search or filter criteria'
              : 'No appointments scheduled yet'}
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">Patient</th>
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
                        {appointment.patient?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        📞 {appointment.patient?.phone}
                      </div>
                      <div className="text-xs text-gray-400">
                        ✉️ {appointment.patient?.email}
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
                        className="text-primary-600 hover:text-primary-900 text-sm font-medium flex items-center"
                      >
                        <FiEye className="h-4 w-4 mr-1" />
                        View
                      </button>
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                            disabled={updatingStatus[appointment._id]}
                            className="text-green-600 hover:text-green-900 text-sm font-medium"
                          >
                            {updatingStatus[appointment._id] ? 'Updating...' : 'Complete'}
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'cancelled')}
                            disabled={updatingStatus[appointment._id]}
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
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="modal-backdrop">
          <div className="modal-content max-w-2xl">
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
                {/* Patient Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-3">Patient Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium">{selectedAppointment.patient?.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium">{selectedAppointment.patient?.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium">{selectedAppointment.patient?.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Role</p>
                      <p className="font-medium capitalize">{selectedAppointment.patient?.role}</p>
                    </div>
                  </div>
                </div>

                {/* Appointment Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Appointment Details</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Date</p>
                        <p className="font-medium">{formatDate(selectedAppointment.appointmentDate)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Time</p>
                        <p className="font-medium">
                          {selectedAppointment.startTime} - {selectedAppointment.endTime}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <span className={`badge ${
                          selectedAppointment.status === 'pending' ? 'badge-pending' :
                          selectedAppointment.status === 'completed' ? 'badge-completed' :
                          'badge-cancelled'
                        }`}>
                          {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Medical Information</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Symptoms</p>
                        <p className="font-medium">{selectedAppointment.symptoms}</p>
                      </div>
                      {selectedAppointment.notes && (
                        <div>
                          <p className="text-sm text-gray-600">Patient Notes</p>
                          <p className="font-medium">{selectedAppointment.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Doctor Actions */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="font-medium text-gray-900 mb-3">Doctor Actions</h3>
                  <div className="flex space-x-3">
                    {selectedAppointment.status === 'pending' && (
                      <>
                        <button
                          onClick={() => {
                            handleStatusUpdate(selectedAppointment._id, 'completed');
                            handleCloseDetails();
                          }}
                          className="btn-primary flex-1"
                          disabled={updatingStatus[selectedAppointment._id]}
                        >
                          {updatingStatus[selectedAppointment._id] ? (
                            <LoadingSpinner size="sm" text="" />
                          ) : (
                            'Mark as Completed'
                          )}
                        </button>
                        <button
                          onClick={() => {
                            handleStatusUpdate(selectedAppointment._id, 'cancelled');
                            handleCloseDetails();
                          }}
                          className="btn-danger flex-1"
                          disabled={updatingStatus[selectedAppointment._id]}
                        >
                          Cancel Appointment
                        </button>
                      </>
                    )}
                    <button
                      onClick={handleCloseDetails}
                      className="btn-secondary flex-1"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointmentsList;