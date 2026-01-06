import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { appointmentsService } from '../services/appointments.js';

export const useAppointments = (params = {}) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
  });

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await appointmentsService.getAppointments(params);
      setAppointments(data.appointments || []);
      
      // Calculate stats
      const appointmentsData = data.appointments || [];
      setStats({
        total: appointmentsData.length,
        pending: appointmentsData.filter(a => a.status === 'pending').length,
        completed: appointmentsData.filter(a => a.status === 'completed').length,
        cancelled: appointmentsData.filter(a => a.status === 'cancelled').length,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch appointments');
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  }, [params]);

  const createAppointment = async (appointmentData) => {
    try {
      setLoading(true);
      const data = await appointmentsService.createAppointment(appointmentData);
      await fetchAppointments(); // Refresh the list
      toast.success('Appointment booked successfully!');
      return { success: true, data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to book appointment';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const updateAppointment = async (id, updateData) => {
    try {
      setLoading(true);
      const data = await appointmentsService.updateAppointment(id, updateData);
      await fetchAppointments(); // Refresh the list
      toast.success('Appointment updated successfully!');
      return { success: true, data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update appointment';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (id) => {
    try {
      setLoading(true);
      const data = await appointmentsService.cancelAppointment(id);
      await fetchAppointments(); // Refresh the list
      toast.success('Appointment cancelled successfully!');
      return { success: true, data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to cancel appointment';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const getDoctors = async () => {
    try {
      const data = await appointmentsService.getDoctors();
      return { success: true, doctors: data.doctors || [] };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch doctors';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const getAvailableSlots = async (doctorId, date) => {
    try {
      const data = await appointmentsService.getAvailableSlots(doctorId, date);
      return { success: true, slots: data.availableSlots || [] };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch available slots';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return {
    appointments,
    loading,
    error,
    stats,
    fetchAppointments,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    getDoctors,
    getAvailableSlots,
  };
};