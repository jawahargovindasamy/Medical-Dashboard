export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^\d{10}$/;
  return re.test(phone);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateName = (name) => {
  return name.length >= 2 && name.length <= 50;
};

export const validateSymptoms = (symptoms) => {
  return symptoms.length >= 10;
};

export const validateAppointmentDate = (date) => {
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selectedDate >= today;
};

export const validateTime = (time) => {
  const re = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return re.test(time);
};

export const validateTimeSlot = (startTime, endTime) => {
  if (!validateTime(startTime) || !validateTime(endTime)) {
    return false;
  }
  
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  
  return startMinutes < endMinutes;
};

export const getValidationErrors = (field, value, extra = {}) => {
  const errors = {
    email: !validateEmail(value) ? 'Please enter a valid email address' : null,
    password: !validatePassword(value) ? 'Password must be at least 6 characters' : null,
    name: !validateName(value) ? 'Name must be between 2 and 50 characters' : null,
    phone: !validatePhone(value) ? 'Please enter a valid 10-digit phone number' : null,
    symptoms: !validateSymptoms(value) ? 'Symptoms description must be at least 10 characters' : null,
    appointmentDate: !validateAppointmentDate(value) ? 'Appointment date cannot be in the past' : null,
    startTime: !validateTime(value) ? 'Please enter a valid time in HH:MM format' : null,
    endTime: !validateTime(value) ? 'Please enter a valid time in HH:MM format' : null,
  };
  
  if (field === 'timeSlot' && extra.startTime && extra.endTime) {
    return !validateTimeSlot(extra.startTime, extra.endTime) 
      ? 'End time must be after start time' 
      : null;
  }
  
  return errors[field] || null;
};