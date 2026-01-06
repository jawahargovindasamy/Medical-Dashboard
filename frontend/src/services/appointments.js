import api from './api.js';

export const appointmentsService = {
  // Get all appointments for current user
  async getAppointments(params = {}) {
    const response = await api.get('/appointments', { params });
    return response.data;
  },

  // Get appointment by ID
  async getAppointmentById(id) {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  },

  // Create new appointment
  async createAppointment(appointmentData) {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  },

  // Update appointment
  async updateAppointment(id, updateData) {
    const response = await api.put(`/appointments/${id}`, updateData);
    return response.data;
  },

  // Cancel appointment
  async cancelAppointment(id) {
    const response = await api.put(`/appointments/${id}`, { status: 'cancelled' });
    return response.data;
  },

  // Get all doctors
  async getDoctors() {
    const response = await api.get('/appointments/doctors');
    return response.data;
  },

  // Get available slots for a doctor
  async getAvailableSlots(doctorId, date) {
    const response = await api.get(`/appointments/slots/${doctorId}/${date}`);
    return response.data;
  },

  // Get appointment statistics
  async getStats() {
    const appointments = await this.getAppointments();
    const stats = {
      total: appointments.length,
      pending: appointments.filter(a => a.status === 'pending').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length,
    };
    return stats;
  }
};