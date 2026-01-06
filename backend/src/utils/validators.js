import { body } from 'express-validator';

export const registerValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['patient', 'doctor']).withMessage('Role must be either patient or doctor'),
  body('phone').matches(/^\d{10}$/).withMessage('Phone must be 10 digits'),
  body('specialization').if(body('role').equals('doctor'))
    .notEmpty().withMessage('Specialization is required for doctors')
];

export const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

export const appointmentValidation = [
  body('appointmentDate').isISO8601().withMessage('Please provide a valid date'),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide valid start time in HH:MM format'),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide valid end time in HH:MM format'),
  body('symptoms').isLength({ min: 10 }).withMessage('Symptoms must be at least 10 characters'),
  body('doctorId').isMongoId().withMessage('Invalid doctor ID')
];