export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const USER_ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
};

export const WORKING_HOURS = {
  START: '09:00',
  END: '17:00',
};

export const SLOT_DURATION = 30; // minutes

export const STATUS_COLORS = {
  pending: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
  },
  completed: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  cancelled: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
  },
};

export const ROLE_COLORS = {
  doctor: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
  },
  patient: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-200',
  },
};

export const SPECIALIZATIONS = [
  'General Physician',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Dentistry',
  'Ophthalmology',
  'ENT',
  'Gynecology',
  'Urology',
];

export const APPOINTMENT_TYPES = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'follow-up', label: 'Follow-up' },
  { value: 'checkup', label: 'Regular Checkup' },
  { value: 'emergency', label: 'Emergency' },
];