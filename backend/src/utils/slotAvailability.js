import Appointment from '../models/Appointment.js';

export const checkSlotAvailability = async (doctorId, appointmentDate, startTime, endTime, excludeAppointmentId = null) => {
  try {
    // Convert time strings to minutes for comparison
    const timeToMinutes = (time) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const requestedStart = timeToMinutes(startTime);
    const requestedEnd = timeToMinutes(endTime);

    if (requestedStart >= requestedEnd) {
      return { available: false, reason: 'Start time must be before end time' };
    }

    // Check for overlapping appointments
    const query = {
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      status: { $ne: 'cancelled' },
      $or: [
        // New appointment starts during existing appointment
        { 
          $and: [
            { startTime: { $lte: startTime } },
            { endTime: { $gt: startTime } }
          ]
        },
        // New appointment ends during existing appointment
        { 
          $and: [
            { startTime: { $lt: endTime } },
            { endTime: { $gte: endTime } }
          ]
        },
        // New appointment completely contains existing appointment
        { 
          $and: [
            { startTime: { $gte: startTime } },
            { endTime: { $lte: endTime } }
          ]
        }
      ]
    };

    if (excludeAppointmentId) {
      query._id = { $ne: excludeAppointmentId };
    }

    const overlappingAppointments = await Appointment.find(query);

    if (overlappingAppointments.length > 0) {
      return { 
        available: false, 
        reason: 'Time slot overlaps with existing appointment',
        conflictingSlots: overlappingAppointments.map(apt => ({
          startTime: apt.startTime,
          endTime: apt.endTime
        }))
      };
    }

    // Check if slot is within working hours (9 AM to 5 PM)
    if (requestedStart < 540 || requestedEnd > 1020) { // 9 AM = 540 min, 5 PM = 1020 min
      return { available: false, reason: 'Appointments must be between 9 AM and 5 PM' };
    }

    // Check minimum appointment duration (15 minutes)
    if ((requestedEnd - requestedStart) < 15) {
      return { available: false, reason: 'Minimum appointment duration is 15 minutes' };
    }

    // Check maximum appointment duration (2 hours)
    if ((requestedEnd - requestedStart) > 120) {
      return { available: false, reason: 'Maximum appointment duration is 2 hours' };
    }

    return { available: true };
  } catch (error) {
    console.error('Error checking slot availability:', error);
    return { available: false, reason: 'Error checking availability' };
  }
};

export const getAvailableSlots = async (doctorId, date) => {
  const workingHours = {
    start: '09:00',
    end: '17:00'
  };
  
  const slotDuration = 30; // minutes
  const availableSlots = [];
  
  const [startHour, startMinute] = workingHours.start.split(':').map(Number);
  const [endHour, endMinute] = workingHours.end.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  
  // Get existing appointments for the day
  const existingAppointments = await Appointment.find({
    doctor: doctorId,
    appointmentDate: new Date(date),
    status: { $ne: 'cancelled' }
  }).select('startTime endTime');
  
  // Convert appointments to blocked time ranges
  const blockedRanges = existingAppointments.map(apt => ({
    start: timeToMinutes(apt.startTime),
    end: timeToMinutes(apt.endTime)
  }));
  
  // Generate slots
  for (let time = startMinutes; time + slotDuration <= endMinutes; time += slotDuration) {
    const slotStart = minutesToTime(time);
    const slotEnd = minutesToTime(time + slotDuration);
    
    // Check if slot overlaps with any blocked range
    const isBlocked = blockedRanges.some(range => 
      (time >= range.start && time < range.end) ||
      (time + slotDuration > range.start && time + slotDuration <= range.end) ||
      (time <= range.start && time + slotDuration >= range.end)
    );
    
    if (!isBlocked) {
      availableSlots.push({
        startTime: slotStart,
        endTime: slotEnd
      });
    }
  }
  
  return availableSlots;
};

function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}