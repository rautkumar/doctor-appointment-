
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaCalendarAlt,
  FaUserMd,
  FaUser,
  FaStethoscope,
  FaNotesMedical,
  FaCheckCircle,
  FaClock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaArrowRight,
  FaTimes,
  FaRegCalendarAlt,
  FaHome,
  FaInfoCircle,
  FaHospital,
  FaUserNurse,
  FaMedal,
  FaCalendarDay,
  FaClinicMedical
} from 'react-icons/fa';
import { IoMdTime } from 'react-icons/io';
import { BsCalendarCheck, BsCalendarPlus, BsClockHistory } from 'react-icons/bs';
import { GiMedicines } from 'react-icons/gi';

const Appointments = () => {
  // State Management
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    patientName: '',
    doctor: '',
    date: '',
    time: '',
    notes: '',
    phone: '',
    email: '',
    reason: 'general-checkup',
    age: '',
    gender: 'male',
    insurance: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState('book');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [error, setError] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [isLoadingPatient, setIsLoadingPatient] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API Endpoints (Change these to your actual backend endpoints)
  // Change these lines:
  const API_BASE_URL = 'http://localhost:8000';
  const DOCTORS_ENDPOINT = `${API_BASE_URL}/api/doctors`;
  const APPOINTMENTS_ENDPOINT = `${API_BASE_URL}/api/appointments`; 
  const PATIENTS_ENDPOINT = `${API_BASE_URL}/api/patients`;

  // Fetch doctors from backend API
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        const response = await fetch(DOCTORS_ENDPOINT);
        if (!response.ok) {
          throw new Error('Failed to fetch doctors');
        }
        const data = await response.json();
        setDoctors(data);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching doctors:', err);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Add this useEffect to fetch patient data when email changes
  useEffect(() => {
    const fetchPatientData = async () => {
      if (form.email && form.email.includes('@')) {
        try {
          setIsLoadingPatient(true);
          const response = await fetch(`${PATIENTS_ENDPOINT}/${form.email}`);
          if (!response.ok) {
            throw new Error('Failed to fetch patient data');
          }
          const data = await response.json();
          if (data.success && data.patient) {
            setPatientData(data.patient);
            // Auto-fill form with patient data
            setForm(prev => ({
              ...prev,
              patientName: data.patient.patientName,
              age: data.patient.age,
              gender: data.patient.gender,
              phone: data.patient.phone,
              insurance: data.patient.insurance
            }));
          }
        } catch (err) {
          console.error('Error fetching patient data:', err);
          // Don't show error to user - just means patient is new
        } finally {
          setIsLoadingPatient(false);
        }
      }
    };

    const debounceTimer = setTimeout(fetchPatientData, 500);
    return () => clearTimeout(debounceTimer);
  }, [form.email]);

  // Load appointments from backend
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await fetch(APPOINTMENTS_ENDPOINT);
        if (!response.ok) {
          throw new Error('Failed to fetch appointments');
        }
        const data = await response.json();
        setAppointments(data);
      } catch (err) {
        console.error('Error fetching appointments:', err);
      }
    };

    fetchAppointments();
  }, []);


  // Form Handling
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const selectedDoc = doctors.find(doc => doc.name === form.doctor);
      const newAppointment = {
        ...form,
        doctorDetails: selectedDoc || {
          name: form.doctor,
          specialty: 'Unknown',
          image: '/default-doctor.jpg'
        },
        status: 'upcoming'
      };

      // Send to backend
      const response = await fetch(APPOINTMENTS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newAppointment),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create appointment');
      }

      const result = await response.json();

      if (result.success) {
        setAppointments([...appointments, result.appointment]);

        // Reset form
        setForm({
          patientName: '',
          doctor: '',
          date: '',
          time: '',
          notes: '',
          phone: '',
          email: '',
          reason: 'general-checkup',
          age: '',
          gender: 'male',
          insurance: ''
        });

        // Show success message from backend
        setIsSubmitted({
          success: true,
          message: result.message || 'Appointment booked successfully!'
        });
        setTimeout(() => setIsSubmitted(null), 3000);
      } else {
        throw new Error(result.message || 'Failed to create appointment');
      }
    } catch (err) {
      console.error('Error creating appointment:', err);
      setIsSubmitted({
        success: false,
        message: err.message || 'Failed to book appointment. Please try again.'
      });
      setTimeout(() => setIsSubmitted(null), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };
  const cancelAppointment = async (id) => {
    try {
      const response = await fetch(`${APPOINTMENTS_ENDPOINT}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete appointment');
      }

      setAppointments(appointments.filter(appt => appt.id !== id));
    } catch (err) {
      console.error('Error deleting appointment:', err);
      setError(err.message);
    }
  };

  const viewDoctorDetails = (doctor) => {
    setCurrentDoctor(doctor);
    setShowDoctorModal(true);
  };

  // Reasons for Visit
  const visitReasons = [
    { id: 'general-checkup', name: 'General Checkup', icon: <FaClinicMedical className="mr-2" /> },
    { id: 'consultation', name: 'Consultation', icon: <FaUserNurse className="mr-2" /> },
    { id: 'follow-up', name: 'Follow-up Visit', icon: <BsClockHistory className="mr-2" /> },
    { id: 'emergency', name: 'Emergency', icon: <FaHospital className="mr-2" /> },
    { id: 'vaccination', name: 'Vaccination', icon: <GiMedicines className="mr-2" /> },
    { id: 'other', name: 'Other', icon: <FaInfoCircle className="mr-2" /> }
  ];

  const genders = [
    { id: 'male', name: 'Male' },
    { id: 'female', name: 'Female' },
    { id: 'other', name: 'Other' },
    { id: 'prefer-not-to-say', name: 'Prefer not to say' }
  ];

  // Star Rating Component
  const StarRating = ({ rating }) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`text-${i <= Math.floor(rating) ? 'yellow-400' : 'gray-300'} text-sm`}
        >
          ★
        </span>
      );
    }
    return <div className="flex">{stars}</div>;
  };

  // Doctor Details Modal Component
  const DoctorDetailsModal = () => (
    <AnimatePresence>
      {showDoctorModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowDoctorModal(false)}
        >
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {loadingDoctors ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading doctor details...</p>
              </div>
            ) : error ? (
              <div className="p-6 text-center text-red-500">
                <p>Error loading doctor details: {error}</p>
                <button
                  onClick={() => setShowDoctorModal(false)}
                  className="mt-4 px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            ) : currentDoctor ? (
              <>
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                  <h2 className="text-2xl font-bold flex items-center justify-between">
                    <span>Doctor Profile</span>
                    <button
                      onClick={() => setShowDoctorModal(false)}
                      className="text-white hover:text-blue-100"
                    >
                      <FaTimes />
                    </button>
                  </h2>
                </div>
                <div className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-shrink-0">
                      <img
                        src={currentDoctor.image || '/default-doctor.jpg'}
                        alt={currentDoctor.name}
                        className="w-32 h-32 rounded-full object-cover border-4 border-blue-100 shadow-md mx-auto"
                      />
                      <div className="mt-4 text-center">
                        <StarRating rating={currentDoctor.rating || 0} />
                        <p className="text-sm text-gray-500 mt-1">{(currentDoctor.rating || 0).toFixed(1)}/5.0</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">{currentDoctor.name}</h3>
                      <p className="text-blue-600 font-medium text-lg">{currentDoctor.specialty || 'General Practitioner'}</p>

                      <div className="mt-4 space-y-3">
                        <div className="flex items-start">
                          <FaMedal className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800">Education</h4>
                            <p className="text-gray-600">{currentDoctor.education || 'Not specified'}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <FaClock className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800">Experience</h4>
                            <p className="text-gray-600">{currentDoctor.experience || 'Not specified'}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <FaCalendarDay className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800">Availability</h4>
                            <p className="text-gray-600">{currentDoctor.availability || 'Not specified'}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <FaUser className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800">Languages</h4>
                            <p className="text-gray-600">{currentDoctor.languages || 'Not specified'}</p>
                          </div>
                        </div>
                      </div>

                      {currentDoctor.bio && (
                        <div className="mt-6">
                          <h4 className="font-semibold text-gray-800 mb-2">About Dr. {currentDoctor.name.split(' ')[1] || currentDoctor.name}</h4>
                          <p className="text-gray-600">{currentDoctor.bio}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <motion.button
                      onClick={() => {
                        setForm({ ...form, doctor: currentDoctor.name });
                        setShowDoctorModal(false);
                        setActiveTab('book');
                      }}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2 px-6 rounded-lg font-medium shadow-md transition-all hover:shadow-lg flex items-center"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      Book Appointment <FaCalendarAlt className="ml-2" />
                    </motion.button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 text-center">
                <p className="text-gray-600">No doctor data available</p>
                <button
                  onClick={() => setShowDoctorModal(false)}
                  className="mt-4 px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 font-sans">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <FaHospital className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-blue-800">MedCare Clinic</span>
            </div>
            <div className="flex items-center space-x-4">
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <FaHome className="mr-1" /> Home
              </a>
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <FaUserMd className="mr-1" /> Doctors
              </a>
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <FaInfoCircle className="mr-1" /> About
              </a>
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <FaPhoneAlt className="mr-1" /> Contact
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div className="py-10 px-4 sm:px-6 lg:px-8">
        {/* Animated Header */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-blue-800 mb-3">
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Medical Appointment Booking
            </span>
          </h1>
          <p className="text-lg text-blue-600 max-w-2xl mx-auto">
            Schedule your visit with our expert specialists in just a few clicks.
          </p>
        </motion.div>

        {/* Success Notification */}
        <AnimatePresence>
          {isSubmitted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`fixed top-6 right-6 border-l-4 px-6 py-3 rounded-lg shadow-lg z-50 flex items-center ${isSubmitted.success
                ? 'bg-green-100 border-green-500 text-green-700'
                : 'bg-red-100 border-red-500 text-red-700'
                }`}
            >
              {isSubmitted.success ? (
                <FaCheckCircle className="mr-3 text-xl text-green-500" />
              ) : (
                <FaTimes className="mr-3 text-xl text-red-500" />
              )}
              <div>
                <p className="font-semibold">
                  {isSubmitted.success ? 'Success!' : 'Error!'}
                </p>
                <p className="text-sm">{isSubmitted.message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Separated Tab Buttons */}
        <motion.div
          className="flex justify-center space-x-4 mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <motion.button
            onClick={() => setActiveTab('book')}
            className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center ${activeTab === 'book' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-blue-50 shadow-md'}`}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <BsCalendarPlus className="mr-2" /> Book Appointment
          </motion.button>
          <motion.button
            onClick={() => setActiveTab('view')}
            className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center ${activeTab === 'view' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-blue-50 shadow-md'}`}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <BsCalendarCheck className="mr-2" /> My Appointments
          </motion.button>
        </motion.div>

        {/* Book Appointment Tab */}
        {activeTab === 'book' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-6xl mx-auto"
          >
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Appointment Form */}
              <motion.div
                className="lg:col-span-2 bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                  <h2 className="text-2xl font-bold flex items-center">
                    <FaCalendarAlt className="mr-3" /> Patient Information
                  </h2>
                  <p className="text-blue-100 mt-1">Fill in your details to book an appointment</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Patient Name */}
                    <div>
                      <label className="block font-medium text-gray-700 mb-2 flex items-center">
                        <FaUser className="mr-2 text-blue-500" /> Full Name
                      </label>
                      <input
                        type="text"
                        name="patientName"
                        value={form.patientName}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800"
                        placeholder="Fullname"
                      />
                    </div>

                    {/* Age */}
                    <div>
                      <label className="block font-medium text-gray-700 mb-2">Age</label>
                      <input
                        type="number"
                        name="age"
                        value={form.age}
                        onChange={handleChange}
                        min="0"
                        max="120"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800"
                        placeholder="Your age"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block font-medium text-gray-700 mb-2">Gender</label>
                      <select
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800 appearance-none bg-white"
                      >
                        {genders.map((gender) => (
                          <option key={gender.id} value={gender.id}>{gender.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Insurance */}
                    <div>
                      <label className="block font-medium text-gray-700 mb-2">Insurance Provider</label>
                      <input
                        type="text"
                        name="insurance"
                        value={form.insurance}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800"
                        placeholder="Insurance company"
                      />
                    </div>

                    {/* Contact Number */}
                    <div>
                      <label className="block font-medium text-gray-700 mb-2 flex items-center">
                        <FaPhoneAlt className="mr-2 text-blue-500" /> Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800"
                        placeholder="+1 (123) 456-7890"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block font-medium text-gray-700 mb-2 flex items-center">
                        <FaEnvelope className="mr-2 text-blue-500" /> Email Address
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800"
                          placeholder="your@email.com"
                        />
                        {isLoadingPatient && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-blue-500"></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Reason for Visit */}
                    <div className="md:col-span-2">
                      <label className="block font-medium text-gray-800 mb-2 flex items-center">
                        <FaNotesMedical className="mr-2 text-blue-500" /> Reason for Visit
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {visitReasons.map((reason) => (
                          <motion.div
                            key={reason.id}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className={`p-3 border rounded-lg cursor-pointer transition-all ${form.reason === reason.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                            onClick={() => setForm({ ...form, reason: reason.id })}
                          >
                            <div className="flex items-center text-gray-800">
                              {reason.icon}
                              <span>{reason.name}</span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Doctor Selection */}
                    <div className="md:col-span-2">
                      <label className="block font-medium text-gray-700 mb-2 flex items-center">
                        <FaUserMd className="mr-2 text-blue-500" /> Select Doctor
                      </label>
                      {loadingDoctors ? (
                        <div className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-100 animate-pulse">
                          Loading doctors...
                        </div>
                      ) : error ? (
                        <div className="w-full px-4 py-3 border border-red-200 rounded-lg bg-red-50 text-red-600">
                          Error loading doctors: {error}
                        </div>
                      ) : (
                        <select
                          name="doctor"
                          value={form.doctor}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800 appearance-none bg-white"
                        >
                          <option value="">-- Select a Doctor --</option>
                          {doctors.map((doc, index) => (
                            <option key={index} value={doc.name}>{doc.name} - {doc.specialty}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Date & Time */}
                    <div className="grid grid-cols-2 gap-4 md:col-span-2">
                      <div>
                        <label className="block font-medium text-gray-700 mb-2">Appointment Date</label>
                        <div className="relative">
                          <input
                            type="date"
                            name="date"
                            value={form.date}
                            onChange={handleChange}
                            required
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent pl-10 transition-all text-gray-800"
                          />
                          <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        </div>
                      </div>
                      <div>
                        <label className="block font-medium text-gray-700 mb-2">Preferred Time</label>
                        <div className="relative">
                          <input
                            type="time"
                            name="time"
                            value={form.time}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent pl-10 transition-all text-gray-800"
                          />
                          <IoMdTime className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                        </div>
                      </div>
                    </div>

                    {/* Additional Notes */}
                    <div className="md:col-span-2">
                      <label className="block font-medium text-gray-700 mb-2 flex items-center">
                        <FaNotesMedical className="mr-2 text-blue-500" /> Additional Notes
                      </label>
                      <textarea
                        name="notes"
                        value={form.notes}
                        onChange={handleChange}
                        rows="4"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-gray-800"
                        placeholder="Describe your symptoms or special requests..."
                      />
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    className="mt-8 w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 px-6 rounded-lg font-semibold shadow-lg flex items-center justify-center transition-all hover:shadow-xl group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        Confirm Appointment <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>

              {/* Doctors & Clinic Info */}
              <div className="space-y-6">
                {/* Selected Doctor Profile (Conditional) */}
                {form.doctor && (
                  <motion.div
                    className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                      <h3 className="text-xl font-bold flex items-center">
                        <FaUserMd className="mr-2" /> Your Selected Doctor
                      </h3>
                    </div>
                    <div className="p-6">
                      {doctors.filter(doc => doc.name === form.doctor).map(doctor => (
                        <div key={doctor.name} className="flex flex-col items-center text-center">
                          <motion.div
                            className="relative mb-4"
                            whileHover={{ scale: 1.05 }}
                            onClick={() => viewDoctorDetails(doctor)}
                          >
                            <img
                              src={doctor.image || '/default-doctor.jpg'}
                              alt={doctor.name}
                              className="w-24 h-24 rounded-full object-cover border-4 border-blue-100 shadow-md cursor-pointer"
                            />
                            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded-full shadow-sm">
                              <StarRating rating={doctor.rating || 0} />
                            </div>
                          </motion.div>
                          <h4 className="text-xl font-bold text-gray-800">{doctor.name}</h4>
                          <p className="text-blue-600 font-medium">{doctor.specialty}</p>
                          <div className="mt-4 text-sm text-gray-600 space-y-2">
                            <p className="flex items-center justify-center">
                              <FaClock className="mr-2 text-blue-500" /> {doctor.experience || 'N/A'} experience
                            </p>
                            <p className="flex items-center justify-center">
                              <FaRegCalendarAlt className="mr-2 text-blue-500" /> Available: {doctor.availability || 'Not specified'}
                            </p>
                          </div>
                          <motion.button
                            onClick={() => viewDoctorDetails(doctor)}
                            className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                            whileHover={{ x: 3 }}
                          >
                            View full profile <FaArrowRight className="ml-1 text-xs" />
                          </motion.button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Clinic Information */}
                <motion.div
                  className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                    <h3 className="text-xl font-bold flex items-center">
                      <FaMapMarkerAlt className="mr-2" /> Clinic Information
                    </h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-start">
                      <FaMapMarkerAlt className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-800">Address</h4>
                        <p className="text-gray-600">123 Medical Plaza, Suite 400<br />Health City, HC 12345</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <FaPhoneAlt className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-800">Contact</h4>
                        <p className="text-gray-600">+1 (123) 456-7890<br />emergency: +1 (123) 456-7891</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <FaEnvelope className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-800">Email</h4>
                        <p className="text-gray-600">appointments@medcare.com<br />support@medcare.com</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <FaClock className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-800">Working Hours</h4>
                        <p className="text-gray-600">
                          Monday-Friday: 8:00 AM - 8:00 PM<br />
                          Saturday: 9:00 AM - 4:00 PM<br />
                          Sunday: Closed
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Emergency Info */}
                <motion.div
                  className="bg-red-50 border border-red-100 rounded-xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <h3 className="text-lg font-bold text-red-800 mb-3 flex items-center">
                    <FaHospital className="mr-2" /> Emergency Information
                  </h3>
                  <p className="text-red-700 mb-2">For medical emergencies, please call:</p>
                  <p className="text-xl font-bold text-red-600">911 or 112</p>
                  <p className="text-sm text-red-600 mt-3">Our emergency department is open 24/7 for critical cases.</p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {/* View Appointments Tab */}
        {activeTab === 'view' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                <h2 className="text-2xl font-bold flex items-center">
                  <BsCalendarCheck className="mr-3" /> Your Appointments
                </h2>
                <p className="text-blue-100 mt-1">{appointments.length} upcoming appointment(s)</p>
              </div>

              <div className="p-6">
                {appointments.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center py-12"
                  >
                    <div className="text-gray-300 mb-6">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-medium text-gray-700 mb-3">No Appointments Scheduled</h3>
                    <p className="text-gray-500 mb-6">You haven't booked any appointments yet.</p>
                    <motion.button
                      onClick={() => setActiveTab('book')}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 px-8 rounded-lg font-medium shadow-md transition-all hover:shadow-lg"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Book Your First Appointment
                    </motion.button>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((appointment, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`border rounded-xl p-5 ${appointment.status === 'cancelled' ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'} transition-all`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div className="flex items-start space-x-4">
                            <div className={`p-3 rounded-lg ${appointment.status === 'completed' ? 'bg-green-100 text-green-600' : appointment.status === 'cancelled' ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-blue-600'}`}>
                              {appointment.status === 'completed' ? (
                                <FaCheckCircle className="text-xl" />
                              ) : appointment.status === 'cancelled' ? (
                                <FaTimes className="text-xl" />
                              ) : (
                                <FaClock className="text-xl" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-800">{appointment.patientName}'s Appointment</h3>
                              <div className="flex flex-wrap items-center text-sm text-gray-600 mt-1 space-x-4">
                                <span className="flex items-center">
                                  <FaUserMd className="mr-1" /> {appointment.doctor}
                                </span>
                                <span className="flex items-center">
                                  <FaCalendarAlt className="mr-1" /> {new Date(appointment.date).toLocaleDateString()}
                                </span>
                                <span className="flex items-center">
                                  <IoMdTime className="mr-1" /> {appointment.time}
                                </span>
                              </div>
                              {appointment.notes && (
                                <p className="text-sm text-gray-500 mt-2">
                                  <span className="font-medium">Notes:</span> {appointment.notes}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="mt-4 md:mt-0 flex space-x-3">
                            {appointment.status === 'upcoming' && (
                              <>
                                <motion.button
                                  onClick={() => cancelAppointment(appointment.id)}
                                  className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  Cancel
                                </motion.button>
                                <motion.button
                                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  Reschedule
                                </motion.button>
                              </>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Doctor Details Modal */}
      <DoctorDetailsModal />

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <FaHospital className="mr-2" /> MedCare Clinic
            </h3>
            <p className="text-gray-300 text-sm">
              Providing quality healthcare services with compassion and excellence since 2005.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Services</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Doctors</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Appointments</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Services</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">General Medicine</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pediatrics</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Cardiology</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Dermatology</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Contact Us</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-center">
                <FaPhoneAlt className="mr-2" /> +1 (123) 456-7890
              </li>
              <li className="flex items-center">
                <FaEnvelope className="mr-2" /> info@medcare.com
              </li>
              <li className="flex items-center">
                <FaMapMarkerAlt className="mr-2" /> 123 Medical Plaza, Health City
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} MedCare Clinic. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Appointments;