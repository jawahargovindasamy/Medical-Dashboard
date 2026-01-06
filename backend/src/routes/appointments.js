import express from 'express';
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  getAvailableSlotsForDoctor,
  getAllDoctors
} from '../controllers/appointments.js';
import { protect, authorize } from '../middleware/auth.js';
import { appointmentValidation } from '../utils/validators.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all appointments (both doctors and patients can access, but see different data)
router.get('/', getAppointments);

// Get all doctors (for patients to book appointments)
router.get('/doctors', authorize('patient'), getAllDoctors);

// Get available slots for a doctor on specific date
router.get('/slots/:doctorId/:date', authorize('patient'), getAvailableSlotsForDoctor);

// Create appointment (patients only)
router.post('/', authorize('patient'), appointmentValidation, validate, createAppointment);

// Update appointment status
router.put('/:id', updateAppointmentStatus);

export default router;