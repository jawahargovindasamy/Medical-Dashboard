import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import { FiSearch, FiCalendar, FiClock, FiUser, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useAppointments } from '../../hooks/useAppointments.js';
import { formatDate, formatTimeSlot } from '../../utils/formatTime.js';
import { SPECIALIZATIONS } from '../../utils/constants.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import ErrorAlert from '../common/ErrorAlert.jsx';

const BookAppointment = () => {
  const navigate = useNavigate();
  const { createAppointment, getDoctors, getAvailableSlots } = useAppointments();
  
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [formData, setFormData] = useState({
    symptoms: '',
    notes: '',
    type: 'consultation',
    urgency: 'normal'
  });
  const [loading, setLoading] = useState({
    doctors: false,
    slots: false,
    booking: false
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');

  // Fetch doctors on component mount
  useEffect(() => {
    fetchDoctors();
  }, []);

  // Filter doctors based on search and specialization
  useEffect(() => {
    let filtered = doctors;
    
    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedSpecialization) {
      filtered = filtered.filter(doctor =>
        doctor.specialization === selectedSpecialization
      );
    }
    
    setFilteredDoctors(filtered);
  }, [doctors, searchTerm, selectedSpecialization]);

  // Fetch available slots when doctor and date are selected
  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchDoctors = async () => {
    setLoading(prev => ({ ...prev, doctors: true }));
    try {
      const result = await getDoctors();
      if (result.success) {
        setDoctors(result.doctors);
        setFilteredDoctors(result.doctors);
      }
    } catch (error) {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(prev => ({ ...prev, doctors: false }));
    }
  };

  const fetchAvailableSlots = async () => {
    setLoading(prev => ({ ...prev, slots: true }));
    setAvailableSlots([]);
    setSelectedSlot(null);
    
    try {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      const result = await getAvailableSlots(selectedDoctor._id, formattedDate);
      
      if (result.success) {
        setAvailableSlots(result.slots);
        if (result.slots.length === 0) {
          toast.error('No available slots for this date');
        }
      }
    } catch (error) {
      toast.error('Failed to fetch available slots');
    } finally {
      setLoading(prev => ({ ...prev, slots: false }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    setStep(2);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const validateForm = () => {
    if (!formData.symptoms.trim()) {
      toast.error('Please describe your symptoms');
      return false;
    }
    
    if (formData.symptoms.trim().length < 10) {
      toast.error('Symptoms description must be at least 10 characters');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(prev => ({ ...prev, booking: true }));

    try {
      const appointmentData = {
        doctorId: selectedDoctor._id,
        appointmentDate: selectedDate.toISOString().split('T')[0],
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        symptoms: formData.symptoms,
        notes: formData.notes,
        type: formData.type,
        urgency: formData.urgency
      };

      const result = await createAppointment(appointmentData);
      
      if (result.success) {
        toast.success('Appointment booked successfully!');
        navigate('/appointments');
      }
    } catch (error) {
      // Error is handled in the service
    } finally {
      setLoading(prev => ({ ...prev, booking: false }));
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((stepNum) => (
        <React.Fragment key={stepNum}>
          <div className="flex flex-col items-center">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center ${
                step >= stepNum
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              {stepNum}
            </div>
            <span className="text-xs mt-2 text-gray-600">
              {stepNum === 1 && 'Select Doctor'}
              {stepNum === 2 && 'Choose Date'}
              {stepNum === 3 && 'Pick Time'}
              {stepNum === 4 && 'Details'}
            </span>
          </div>
          {stepNum < 4 && (
            <div
              className={`h-1 w-16 mx-2 ${
                step > stepNum ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
        <p className="text-gray-600 mt-2">Schedule an appointment with a healthcare provider</p>
      </div>

      {/* Step Indicator */}
      {renderStepIndicator()}

      <div className="bg-white rounded-xl shadow-lg p-6">
        {/* Step 1: Select Doctor */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Select a Doctor</h2>
            
            {/* Search and Filter */}
            <div className="mb-6 space-y-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search doctors by name or specialization..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Specialization
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedSpecialization('')}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                      selectedSpecialization === ''
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All Specialties
                  </button>
                  {SPECIALIZATIONS.slice(0, 8).map((spec) => (
                    <button
                      key={spec}
                      onClick={() => setSelectedSpecialization(spec)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                        selectedSpecialization === spec
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Doctors List */}
            {loading.doctors ? (
              <LoadingSpinner text="Loading doctors..." />
            ) : filteredDoctors.length === 0 ? (
              <div className="text-center py-12">
                <FiUser className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No doctors found</h3>
                <p className="text-gray-600">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDoctors.map((doctor) => (
                  <div
                    key={doctor._id}
                    className={`border rounded-xl p-5 cursor-pointer transition-all hover:shadow-md ${
                      selectedDoctor?._id === doctor._id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                    onClick={() => handleDoctorSelect(doctor)}
                  >
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <div className="h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-primary-600 font-semibold text-lg">
                            {doctor.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                        <p className="text-sm text-primary-600 font-medium">{doctor.specialization}</p>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-gray-600 flex items-center">
                            <FiUser className="h-4 w-4 mr-1" />
                            {doctor.email}
                          </p>
                          <p className="text-sm text-gray-600">📞 {doctor.phone}</p>
                        </div>
                        <div className="mt-3">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Available Today
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Date */}
        {step === 2 && selectedDoctor && (
          <div>
            <div className="mb-6">
              <button
                onClick={handleBack}
                className="text-primary-600 hover:text-primary-700 font-medium flex items-center"
              >
                ← Back to doctors
              </button>
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Select Date for Dr. {selectedDoctor.name}
            </h2>
            <p className="text-gray-600 mb-6">{selectedDoctor.specialization}</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-primary-600 font-semibold">
                        {selectedDoctor.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Dr. {selectedDoctor.name}</h3>
                      <p className="text-sm text-gray-600">{selectedDoctor.specialization}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Choose Appointment Date
                  </label>
                  <DatePicker
                    selected={selectedDate}
                    onChange={handleDateChange}
                    minDate={new Date()}
                    dateFormat="MMMM d, yyyy"
                    inline
                    className="border-0"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Available Time Slots</h3>
                
                {loading.slots ? (
                  <LoadingSpinner text="Loading available slots..." />
                ) : availableSlots.length === 0 ? (
                  <div className="text-center py-8">
                    <FiClock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No slots available</h4>
                    <p className="text-gray-600 mb-4">Try selecting a different date</p>
                    <button
                      onClick={fetchAvailableSlots}
                      className="btn-secondary"
                    >
                      Refresh Slots
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSlotSelect(slot)}
                        className={`p-4 border rounded-lg text-center transition-all ${
                          selectedSlot === slot
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-medium text-lg">
                          {slot.startTime}
                        </div>
                        <div className="text-sm text-gray-500">to {slot.endTime}</div>
                        <div className="text-xs text-gray-400 mt-1">30 mins</div>
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start">
                    <FiAlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                    <div>
                      <p className="text-sm text-blue-700">
                        <span className="font-medium">Note:</span> Appointments are scheduled in 30-minute slots.
                        Please arrive 10 minutes before your scheduled time.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {selectedSlot && (
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setStep(3)}
                  className="btn-primary px-8"
                >
                  Continue to Details →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Appointment Details */}
        {step === 3 && selectedDoctor && selectedSlot && (
          <div>
            <div className="mb-6">
              <button
                onClick={handleBack}
                className="text-primary-600 hover:text-primary-700 font-medium flex items-center"
              >
                ← Back to time selection
              </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mb-6">Appointment Details</h2>

            {/* Appointment Summary */}
            <div className="mb-8 p-6 bg-gray-50 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Doctor</p>
                  <p className="font-medium">Dr. {selectedDoctor.name}</p>
                  <p className="text-sm text-gray-600">{selectedDoctor.specialization}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-medium">{formatDate(selectedDate)}</p>
                  <p className="text-sm text-gray-600">
                    {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Time</p>
                  <p className="font-medium">{formatTimeSlot(selectedSlot.startTime, selectedSlot.endTime)}</p>
                  <p className="text-sm text-gray-600">30 minutes</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-medium">Clinic Room 5</p>
                  <p className="text-sm text-gray-600">Main Building</p>
                </div>
              </div>
            </div>

            {/* Appointment Details Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">
                    Appointment Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="consultation">Consultation</option>
                    <option value="follow-up">Follow-up</option>
                    <option value="checkup">Regular Checkup</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">
                    Urgency Level
                  </label>
                  <select
                    name="urgency"
                    value={formData.urgency}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">
                  Symptoms Description *
                </label>
                <textarea
                  name="symptoms"
                  rows="4"
                  required
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Please describe your symptoms in detail. Include information about when they started, severity, and any factors that make them better or worse."
                />
                <p className="text-sm text-gray-500 mt-1">
                  Minimum 10 characters. Be as detailed as possible to help the doctor understand your condition.
                </p>
              </div>

              <div>
                <label className="form-label">
                  Additional Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  rows="3"
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Any additional information, questions for the doctor, or specific concerns you'd like to discuss..."
                />
              </div>

              {/* Terms and Conditions */}
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start">
                  <FiAlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2" />
                  <div>
                    <p className="text-sm text-yellow-800">
                      By booking this appointment, you agree to our{' '}
                      <a href="#" className="font-medium underline">Terms of Service</a>{' '}
                      and confirm that you've provided accurate information. 
                      Cancellations must be made at least 24 hours in advance.
                    </p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-between pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-secondary"
                  disabled={loading.booking}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={loading.booking}
                  className="btn-primary px-8"
                >
                  {loading.booking ? (
                    <LoadingSpinner size="sm" text="Booking..." />
                  ) : (
                    'Confirm Appointment'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;