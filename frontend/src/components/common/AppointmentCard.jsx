import React from 'react';
import { FiCalendar, FiClock, FiUser, FiMapPin } from 'react-icons/fi';
import { formatDate, formatTimeSlot } from '../../utils/formatTime.js';
import { STATUS_COLORS } from '../../utils/constants.js';

const AppointmentCard = ({ 
  appointment, 
  onAction, 
  actionLabel = 'View Details',
  showPatient = true,
  showDoctor = true 
}) => {
  const statusColors = STATUS_COLORS[appointment.status] || STATUS_COLORS.pending;
  
  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center mb-2">
            <span className={`badge ${statusColors.bg} ${statusColors.text} border ${statusColors.border}`}>
              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
            </span>
            <span className="ml-2 text-sm text-gray-500">
              {appointment.type || 'Consultation'}
            </span>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900">
            Appointment #{appointment._id?.slice(-6) || 'N/A'}
          </h3>
        </div>
        
        {appointment.urgency === 'high' && (
          <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
            Urgent
          </span>
        )}
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center text-gray-600">
          <FiCalendar className="h-4 w-4 mr-2 flex-shrink-0" />
          <span className="text-sm">{formatDate(appointment.appointmentDate)}</span>
        </div>
        
        <div className="flex items-center text-gray-600">
          <FiClock className="h-4 w-4 mr-2 flex-shrink-0" />
          <span className="text-sm">{formatTimeSlot(appointment.startTime, appointment.endTime)}</span>
          <span className="ml-2 text-xs text-gray-500">
            ({appointment.duration || '30 mins'})
          </span>
        </div>
        
        {showDoctor && appointment.doctor && (
          <div className="flex items-center text-gray-600">
            <FiUser className="h-4 w-4 mr-2 flex-shrink-0" />
            <div>
              <span className="text-sm font-medium">Dr. {appointment.doctor.name}</span>
              {appointment.doctor.specialization && (
                <span className="ml-2 text-xs text-gray-500">
                  ({appointment.doctor.specialization})
                </span>
              )}
            </div>
          </div>
        )}
        
        {showPatient && appointment.patient && (
          <div className="flex items-center text-gray-600">
            <FiUser className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="text-sm">Patient: {appointment.patient.name}</span>
          </div>
        )}
        
        {appointment.symptoms && (
          <div className="mt-3">
            <p className="text-sm font-medium text-gray-700 mb-1">Symptoms:</p>
            <p className="text-sm text-gray-600 line-clamp-2">{appointment.symptoms}</p>
          </div>
        )}
        
        {appointment.notes && (
          <div className="mt-2">
            <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
            <p className="text-sm text-gray-600 line-clamp-2">{appointment.notes}</p>
          </div>
        )}
      </div>
      
      {onAction && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={() => onAction(appointment)}
            className="btn-primary w-full"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;