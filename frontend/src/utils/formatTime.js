import { format, parseISO, isValid, parse, differenceInMinutes } from 'date-fns';

export const formatDateTime = (dateString, timeString) => {
  try {
    const date = new Date(dateString);
    if (!isValid(date)) return 'Invalid date';
    
    const formattedDate = format(date, 'PPP');
    return `${formattedDate} at ${timeString}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

export const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    if (!isValid(date)) return 'Invalid date';
    
    return format(date, 'PPP');
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

export const formatTimeSlot = (startTime, endTime) => {
  return `${startTime} - ${endTime}`;
};

export const getTimeFromDate = (date) => {
  return format(date, 'HH:mm');
};

export const getDateFromString = (dateString) => {
  const date = new Date(dateString);
  return isValid(date) ? date : new Date();
};

export const formatDuration = (startTime, endTime) => {
  try {
    const start = parse(startTime, 'HH:mm', new Date());
    const end = parse(endTime, 'HH:mm', new Date());
    const minutes = differenceInMinutes(end, start);
    
    if (minutes < 60) {
      return `${minutes} minutes`;
    } else if (minutes === 60) {
      return '1 hour';
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 
        ? `${hours} hr ${remainingMinutes} min`
        : `${hours} hours`;
    }
  } catch (error) {
    return 'Invalid duration';
  }
};

export const isFutureDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
};

export const getDayName = (dateString) => {
  try {
    const date = new Date(dateString);
    return format(date, 'EEEE');
  } catch (error) {
    return 'Unknown';
  }
};

export const getRelativeTime = (dateString) => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((date - now) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Tomorrow';
    if (diffInDays === -1) return 'Yesterday';
    if (diffInDays > 1 && diffInDays < 7) return `In ${diffInDays} days`;
    if (diffInDays < 0 && diffInDays > -7) return `${Math.abs(diffInDays)} days ago`;
    
    return format(date, 'MMM d, yyyy');
  } catch (error) {
    return formatDate(dateString);
  }
};