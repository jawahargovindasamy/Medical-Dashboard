import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { checkSlotAvailability, getAvailableSlots } from '../utils/slotAvailability.js';

export const createAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, startTime, endTime, symptoms, notes } = req.body;
    
    // Check if doctor exists and is actually a doctor
    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check slot availability
    const availability = await checkSlotAvailability(
      doctorId, 
      appointmentDate, 
      startTime, 
      endTime
    );

    if (!availability.available) {
      return res.status(400).json({ 
        message: 'Slot not available', 
        reason: availability.reason 
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor: doctorId,
      appointmentDate,
      startTime,
      endTime,
      symptoms,
      notes: notes || ''
    });

    // Populate patient and doctor details
    await appointment.populate('patient', 'name email phone');
    await appointment.populate('doctor', 'name email specialization');

    res.status(201).json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAppointments = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'doctor') {
      query.doctor = req.user.id;
    } else if (req.user.role === 'patient') {
      query.patient = req.user.id;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email specialization')
      .sort({ appointmentDate: 1, startTime: 1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check authorization
    if (req.user.role === 'doctor' && appointment.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this appointment' });
    }

    if (req.user.role === 'patient' && appointment.patient.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this appointment' });
    }

    // Doctor can only update status
    if (req.user.role === 'doctor') {
      appointment.status = status;
    }
    
    // Patient can update symptoms and notes
    if (req.user.role === 'patient') {
      if (req.body.symptoms) appointment.symptoms = req.body.symptoms;
      if (req.body.notes !== undefined) appointment.notes = req.body.notes;
    }

    await appointment.save();
    
    await appointment.populate('patient', 'name email phone');
    await appointment.populate('doctor', 'name email specialization');

    res.json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAvailableSlotsForDoctor = async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    
    // Check if doctor exists
    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const availableSlots = await getAvailableSlots(doctorId, date);

    res.json({
      success: true,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization
      },
      date,
      availableSlots
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' })
      .select('name email specialization phone')
      .sort({ name: 1 });

    res.json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};