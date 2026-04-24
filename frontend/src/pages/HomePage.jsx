import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

// API service function for appointment booking
const appointmentAPI = {
  async bookAppointment(appointmentData) {
    try {
      const response = await fetch('http://localhost:3001/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to book appointment');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error booking appointment:', error);
      throw error;
    }
  }
};

// 🍕 FASTAPI DOCTORS SERVICE
const doctorsAPI = {
  // Get all doctors from FastAPI backend
  async getDoctors() {
    try {
      console.log("📞 Calling FastAPI: 'Send me doctors list!'");
      
      const response = await fetch('http://localhost:8000/api/doctors/');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch doctors: ${response.status}`);
      }
      
      const doctors = await response.json();
      console.log("✅ FastAPI sent doctors:", doctors);
      return doctors;
      
    } catch (error) {
      console.error('❌ Error fetching doctors:', error);
      // Return empty array if backend fails
      return [];
    }
  }
};

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentError, setAppointmentError] = useState("");
  const [appointmentSuccess, setAppointmentSuccess] = useState("");

  // 🔄 DOCTORS STATE - From FastAPI backend
  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [doctorsError, setDoctorsError] = useState("");

  // Appointment form state
  const [appointmentForm, setAppointmentForm] = useState({
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    appointmentDate: "",
    appointmentTime: "",
    serviceType: "",
    doctorPreference: "",
    reason: "",
    notes: ""
  });

  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const aboutRef = useRef(null);
  const doctorsRef = useRef(null);
  const testimonialsRef = useRef(null);
  const contactRef = useRef(null);

  const isHeroInView = useInView(heroRef, { once: true, margin: "-20%" });
  const isServicesInView = useInView(servicesRef, { once: true, margin: "-10%" });
  const isAboutInView = useInView(aboutRef, { once: true, margin: "-10%" });
  const isDoctorsInView = useInView(doctorsRef, { once: true, margin: "-10%" });
  const isTestimonialsInView = useInView(testimonialsRef, { once: true, margin: "-10%" });
  const isContactInView = useInView(contactRef, { once: true, margin: "-10%" });

  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🍕 ADD THIS: Load doctors when component mounts
  useEffect(() => {
    loadDoctors();
  }, []);

  // 🍕 ADD THIS: Function to load doctors from FastAPI
  const loadDoctors = async () => {
    setDoctorsLoading(true);
    setDoctorsError("");
    
    try {
      console.log("🔄 Loading doctors from FastAPI...");
      const doctorsData = await doctorsAPI.getDoctors();
      setDoctors(doctorsData);
      console.log("✅ Doctors loaded successfully!");
    } catch (error) {
      console.error("❌ Failed to load doctors:", error);
      setDoctorsError("Failed to load doctors. Please try again later.");
    } finally {
      setDoctorsLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setShowLoginModal(false);
    setEmail("");
    setPassword("");
  };

  const handleSignup = (e) => {
    e.preventDefault();
    setShowSignupModal(false);
    setShowLoginModal(true);
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: "smooth" });
    setIsMenuOpen(false);
  };

  const handleAppointmentClick = () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
    } else {
      setShowAppointmentModal(true);
    }
  };

  // UPDATED: Appointment submit function that sends data to backend
  const handleAppointmentSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAppointmentError("");
    setAppointmentSuccess("");

    try {
      // Validate form
      if (!appointmentForm.patientName || !appointmentForm.patientEmail ||
        !appointmentForm.patientPhone || !appointmentForm.appointmentDate ||
        !appointmentForm.appointmentTime || !appointmentForm.serviceType ||
        !appointmentForm.reason) {
        throw new Error("Please fill in all required fields");
      }

      // Prepare appointment data for backend
      const appointmentData = {
        patient_name: appointmentForm.patientName,
        patient_email: appointmentForm.patientEmail,
        patient_phone: appointmentForm.patientPhone,
        appointment_date: appointmentForm.appointmentDate,
        appointment_time: appointmentForm.appointmentTime,
        service_type: appointmentForm.serviceType,
        doctor_id: appointmentForm.doctorPreference || null,
        reason: appointmentForm.reason,
        notes: appointmentForm.notes
      };

      console.log('Sending appointment data:', appointmentData); // For debugging

      // Submit appointment to backend
      const result = await appointmentAPI.bookAppointment(appointmentData);

      // Success
      setAppointmentSuccess("Appointment booked successfully! We'll contact you to confirm.");

      // Reset form
      setAppointmentForm({
        patientName: "",
        patientEmail: "",
        patientPhone: "",
        appointmentDate: "",
        appointmentTime: "",
        serviceType: "",
        doctorPreference: "",
        reason: "",
        notes: ""
      });

      // Close modal after delay
      setTimeout(() => {
        setShowAppointmentModal(false);
        setAppointmentSuccess("");
      }, 3000);

    } catch (error) {
      console.error('Appointment booking error:', error);
      setAppointmentError(error.message || "Failed to book appointment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAppointmentFormChange = (field, value) => {
    setAppointmentForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Pre-fill form when booking from service or doctor
  useEffect(() => {
    if (selectedService && showAppointmentModal) {
      setAppointmentForm(prev => ({
        ...prev,
        serviceType: selectedService.title
      }));
    }
  }, [selectedService, showAppointmentModal]);

  useEffect(() => {
    if (selectedDoctor && showAppointmentModal) {
      setAppointmentForm(prev => ({
        ...prev,
        doctorPreference: selectedDoctor.name
      }));
    }
  }, [selectedDoctor, showAppointmentModal]);

  const services = [
    {
      title: "General Consultation",
      description: "Comprehensive health assessments and personalized treatment plans.",
      icon: "🩺",
      details: "Our general consultation service provides thorough health assessments tailored to your individual needs. Our experienced physicians take the time to understand your medical history, current symptoms, and health goals. We offer comprehensive physical examinations, health screenings, and develop personalized treatment plans to help you achieve optimal health."
    },
    {
      title: "Pediatric Care",
      description: "Specialized healthcare for children from infancy through adolescence.",
      icon: "👶",
      details: "Our pediatric care team specializes in providing compassionate and comprehensive healthcare for children of all ages. From newborn care and well-child visits to treatment of acute and chronic illnesses, we ensure your child receives the best possible care in a comfortable, child-friendly environment. We also provide immunizations, developmental assessments, and parental guidance."
    },
    {
      title: "Women's Health",
      description: "Comprehensive care for women at all stages of life.",
      icon: "🌸",
      details: "We offer complete women's health services including annual examinations, family planning, prenatal and postnatal care, menopause management, and treatment of gynecological conditions. Our compassionate healthcare providers create a comfortable environment where women can discuss their health concerns openly and receive personalized care."
    },
    {
      title: "Preventive Care",
      description: "Health screenings and vaccinations to prevent illness.",
      icon: "💉",
      details: "Prevention is key to maintaining good health. Our preventive care services include routine health screenings, immunizations, lifestyle counseling, and early detection programs for various diseases. We work with you to identify risk factors and develop strategies to prevent illness before it starts, helping you maintain optimal health throughout your life."
    },
    {
      title: "Chronic Disease Management",
      description: "Ongoing care for conditions like diabetes and hypertension.",
      icon: "❤️",
      details: "Managing chronic conditions requires ongoing care and support. Our team specializes in helping patients manage conditions such as diabetes, hypertension, heart disease, asthma, and arthritis. We provide regular monitoring, medication management, lifestyle counseling, and coordinate with specialists when needed to ensure comprehensive care."
    },
    {
      title: "Minor Procedures",
      description: "In-office treatments and minor surgical procedures.",
      icon: "🔬",
      details: "We perform a variety of minor procedures in our well-equipped clinic, including wound care, suturing, removal of skin lesions, biopsies, and joint injections. Our staff ensures all procedures are performed safely and comfortably, with appropriate pain management and follow-up care to ensure optimal healing."
    },
  ];

  const testimonials = [
    { name: "James Wilson", text: "The care I received at Khushi Clinic was exceptional. Dr. Johnson took the time to listen to all my concerns and explained everything clearly.", rating: 5 },
    { name: "Maria Garcia", text: "I've been bringing my children here for years. The pediatric team is wonderful with kids and always makes them feel comfortable.", rating: 5 },
    { name: "David Kim", text: "I appreciate how efficient and caring the staff is. Wait times are minimal, and the doctors never rush through appointments.", rating: 4 },
    { name: "Sophia Patel", text: "As someone with chronic health issues, I value the comprehensive care and follow-up I receive at Khushi Clinic.", rating: 5 },
  ];

  const features = [
    { title: "Same-Day Appointments", description: "We offer urgent care slots for immediate health concerns.", icon: "⏰" },
    { title: "Modern Facilities", description: "Our clinic is equipped with the latest medical technology.", icon: "🏥" },
    { title: "Online Portal", description: "Access your health records and test results anytime.", icon: "💻" },
    { title: "Friendly Staff", description: "Our team is dedicated to making your visit comfortable.", icon: "👥" },
  ];

  const timeSlots = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
    "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM",
    "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
  ];

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerChildren = {
    visible: { transition: { staggerChildren: 0.1 } }
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 text-gray-800 font-sans antialiased">

      {/* Appointment Booking Modal */}
      <AnimatePresence>
        {showAppointmentModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAppointmentModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-gradient-to-br from-white to-blue-50 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden border border-blue-100">
                {/* Header with Gradient */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-white/20 rounded-xl">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">Book Your Appointment</h2>
                        <p className="text-blue-100 text-sm">Schedule your visit with our expert medical team</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowAppointmentModal(false)}
                      className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Success/Error Messages */}
                {appointmentSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-xl"
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-green-700 font-medium">{appointmentSuccess}</span>
                    </div>
                  </motion.div>
                )}

                {appointmentError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl"
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-red-700 font-medium">{appointmentError}</span>
                    </div>
                  </motion.div>
                )}

                <div className="overflow-y-auto max-h-[calc(95vh-180px)]">
                  <div className="p-8">
                    <form onSubmit={handleAppointmentSubmit} className="space-y-8">
                      {/* Personal Information Section */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-100 shadow-sm"
                      >
                        <div className="flex items-center space-x-3 mb-6">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Full Name
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                value={appointmentForm.patientName}
                                onChange={(e) => handleAppointmentFormChange('patientName', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                placeholder="Enter your full name"
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Email Address
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <input
                                type="email"
                                value={appointmentForm.patientEmail}
                                onChange={(e) => handleAppointmentFormChange('patientEmail', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                placeholder="your@email.com"
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Phone Number
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <input
                                type="tel"
                                value={appointmentForm.patientPhone}
                                onChange={(e) => handleAppointmentFormChange('patientPhone', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                placeholder="(123) 456-7890"
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Service Type
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <select
                                value={appointmentForm.serviceType}
                                onChange={(e) => handleAppointmentFormChange('serviceType', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm appearance-none"
                                required
                              >
                                <option value="">Select a service</option>
                                {services.map((service, index) => (
                                  <option key={index} value={service.title}>
                                    {service.title}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>

                      {/* Appointment Details Section */}
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-100 shadow-sm"
                      >
                        <div className="flex items-center space-x-3 mb-6">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900">Appointment Details</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Preferred Date
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <input
                                type="date"
                                value={appointmentForm.appointmentDate}
                                onChange={(e) => handleAppointmentFormChange('appointmentDate', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                min={new Date().toISOString().split('T')[0]}
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Preferred Time
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <select
                                value={appointmentForm.appointmentTime}
                                onChange={(e) => handleAppointmentFormChange('appointmentTime', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm appearance-none"
                                required
                              >
                                <option value="">Select a time slot</option>
                                {timeSlots.map((time, index) => (
                                  <option key={index} value={time}>
                                    {time}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Doctor Preference
                            </label>
                            <div className="relative">
                              <select
                                value={appointmentForm.doctorPreference}
                                onChange={(e) => handleAppointmentFormChange('doctorPreference', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm appearance-none"
                              >
                                <option value="">Any available doctor</option>
                                {doctors.map((doctor, index) => (
                                  <option key={doctor.id} value={doctor.name}>
                                    {doctor.name} - {doctor.specialty}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Estimated Duration
                            </label>
                            <div className="px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-medium">
                              30-45 minutes
                            </div>
                          </div>
                        </div>
                      </motion.div>

                      {/* Additional Information Section */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-100 shadow-sm"
                      >
                        <div className="flex items-center space-x-3 mb-6">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900">Additional Information</h3>
                        </div>

                        <div className="space-y-6">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                              Reason for Visit
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <textarea
                              value={appointmentForm.reason}
                              onChange={(e) => handleAppointmentFormChange('reason', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm resize-none"
                              rows="3"
                              placeholder="Please describe your symptoms or reason for the appointment in detail..."
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Additional Notes (Optional)
                            </label>
                            <textarea
                              value={appointmentForm.notes}
                              onChange={(e) => handleAppointmentFormChange('notes', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm resize-none"
                              rows="2"
                              placeholder="Any additional information you'd like to share with the doctor..."
                            />
                          </div>
                        </div>
                      </motion.div>

                      {/* Action Buttons */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex flex-col sm:flex-row gap-4 pt-6"
                      >
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 transition-all duration-300 font-semibold shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 flex items-center justify-center group"
                        >
                          {isSubmitting ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Processing Your Appointment...
                            </>
                          ) : (
                            <>
                              <svg className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Confirm & Book Appointment
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAppointmentModal(false)}
                          className="flex-1 px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-300 font-semibold flex items-center justify-center"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Cancel
                        </button>
                      </motion.div>

                      {/* Help Text */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-center pt-4"
                      >
                        <p className="text-sm text-gray-500 flex items-center justify-center">
                          <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          We'll contact you within 24 hours to confirm your appointment
                        </p>
                      </motion.div>
                    </form>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Doctor Profile Modal */}
      <AnimatePresence>
        {selectedDoctor && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDoctor(null)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <button
                  onClick={() => setSelectedDoctor(null)}
                  className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
                >
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="p-8">
                  {/* Doctor Header */}
                  <div className="flex flex-col md:flex-row items-center gap-6 mb-6">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-100">
                      <img
                        src={selectedDoctor.image || "/images/doctor-placeholder.jpg"}
                        alt={selectedDoctor.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "/images/doctor-placeholder.jpg";
                        }}
                      />
                    </div>
                    <div className="text-center md:text-left">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedDoctor.name}</h2>
                      <p className="text-blue-700 text-lg font-semibold mb-1">{selectedDoctor.specialty}</p>
                      <p className="text-gray-600">
                        Experience: {selectedDoctor.experience_years || selectedDoctor.experience}
                      </p>
                      {selectedDoctor.rating && (
                        <p className="text-yellow-600 text-sm mt-1">
                          Rating: {selectedDoctor.rating} ⭐
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Doctor Details */}
                  <div className="space-y-6">
                    {/* Bio */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">About Dr. {selectedDoctor.name.split(' ').pop()}</h3>
                      <p className="text-gray-700 leading-relaxed">
                        {selectedDoctor.bio || "No biography available."}
                      </p>
                    </div>

                    {/* Education */}
                    {selectedDoctor.education && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Education</h3>
                        <p className="text-gray-700">{selectedDoctor.education}</p>
                      </div>
                    )}

                    {/* Languages */}
                    {selectedDoctor.languages && selectedDoctor.languages.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Languages Spoken</h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedDoctor.languages.map((language, index) => (
                            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                              {language}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Availability */}
                    {selectedDoctor.availability && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Availability</h3>
                        <p className="text-gray-700">{selectedDoctor.availability}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                      <button
                        onClick={() => {
                          setSelectedDoctor(null);
                          if (!isLoggedIn) {
                            setShowLoginModal(true);
                          } else {
                            setShowAppointmentModal(true);
                          }
                        }}
                        className="flex-1 px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium flex items-center justify-center"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Book Appointment
                      </button>
                      <button
                        onClick={() => setSelectedDoctor(null)}
                        className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Service Detail Modal */}
      <AnimatePresence>
        {selectedService && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedService(null)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 relative max-h-[90vh] overflow-y-auto">
                <button
                  onClick={() => setSelectedService(null)}
                  className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="text-5xl mb-4">{selectedService.icon}</div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">{selectedService.title}</h2>
                <p className="text-lg text-gray-600 mb-6">{selectedService.description}</p>
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">About This Service</h3>
                  <p className="text-gray-700 leading-relaxed">{selectedService.details}</p>
                </div>

                <button
                  onClick={() => {
                    setSelectedService(null);
                    if (!isLoggedIn) {
                      setShowLoginModal(true);
                    } else {
                      setShowAppointmentModal(true);
                    }
                  }}
                  className="mt-8 w-full px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Book Appointment for This Service
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Login Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLoginModal(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
                <button
                  onClick={() => setShowLoginModal(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                <p className="text-gray-600 mb-6">Sign in to access your appointments</p>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="your@email.com"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium mt-6"
                  >
                    Sign In
                  </button>
                </form>

                <div className="mt-4 text-center text-sm text-gray-600">
                  Don't have an account?{" "}
                  <button
                    onClick={() => {
                      setShowLoginModal(false);
                      setShowSignupModal(true);
                    }}
                    className="text-blue-700 hover:text-blue-800 font-medium"
                  >
                    Sign up
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Signup Modal */}
      <AnimatePresence>
        {showSignupModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSignupModal(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
                <button
                  onClick={() => setShowSignupModal(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
                <p className="text-gray-600 mb-6">Sign up to get started</p>

                <form onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="your@email.com"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="••••••••"
                      required
                      minLength={8}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 font-medium mt-6"
                  >
                    Sign Up
                  </button>
                </form>

                <div className="mt-4 text-center text-sm text-gray-600">
                  Already have an account?{" "}
                  <button
                    onClick={() => {
                      setShowSignupModal(false);
                      setShowLoginModal(true);
                    }}
                    className="text-blue-700 hover:text-blue-800 font-medium"
                  >
                    Sign in
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white/95 backdrop-blur-md shadow-sm px-6 py-4 flex justify-between items-center fixed top-0 left-0 right-0 z-30 border-b border-gray-100">
        <h1
          className="text-2xl font-bold text-blue-900 cursor-pointer flex items-center"
          onClick={() => scrollToSection("home")}
        >
          <svg className="w-8 h-8 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-blue-700">Khushi</span> Clinic
        </h1>

        <div className="hidden md:flex items-center space-x-6">
          <nav>
            <ul className="flex space-x-6 text-base">
              {["Home", "Services", "About", "Doctors", "Testimonials", "Contact"].map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase()}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.toLowerCase());
                    }}
                    className="text-gray-600 hover:text-blue-800 transition-all font-medium"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <button className="px-4 py-2 rounded-lg text-blue-800 bg-blue-100 hover:bg-blue-200 transition-colors font-medium border border-blue-200 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-900 transition-colors font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-5 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium"
              >
                Login
              </button>
            )}
          </div>
        </div>

        <button
          className="md:hidden p-2 text-gray-600"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white shadow-lg fixed w-full z-20 border-b border-gray-100"
            style={{ top: '73px' }}
          >
            <div className="px-6 py-4 space-y-4">
              {["Home", "Services", "About", "Doctors", "Testimonials", "Contact"].map((item) => (
                <div key={item}>
                  <a
                    href={`#${item.toLowerCase()}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.toLowerCase());
                    }}
                    className="block px-3 py-2 text-base text-gray-700 hover:text-blue-800 hover:bg-blue-50 rounded-md"
                  >
                    {item}
                  </a>
                </div>
              ))}
              <div className="pt-4 border-t border-gray-200">
                {isLoggedIn ? (
                  <div className="space-y-3">
                    <button className="w-full px-4 py-2 rounded-lg text-blue-800 bg-blue-100 hover:bg-blue-200 font-medium">
                      Profile
                    </button>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-900 font-medium"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setShowLoginModal(true);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-5 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 font-medium"
                  >
                    Login
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="mt-[73px]">
        {/* Hero Section */}
        <section id="home" ref={heroRef} className="py-20 md:py-28 bg-gradient-to-br from-blue-100 to-white">
          <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
            <motion.div
              className="md:w-1/2 text-center md:text-left"
              initial={{ opacity: 0, x: -50 }}
              animate={isHeroInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.7 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-gray-900">
                Professional Healthcare, <span className="text-blue-800">Compassionate Service</span>
              </h1>
              <p className="text-lg text-gray-700 mb-8 max-w-lg">
                Your trusted partner for comprehensive medical care and advanced treatments. We're dedicated to keeping you and your family healthy.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <button
                  onClick={handleAppointmentClick}
                  className="px-8 py-3.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 shadow-md font-medium"
                >
                  Book Appointment
                </button>
                <button
                  onClick={() => scrollToSection("services")}
                  className="px-8 py-3.5 bg-white border border-blue-300 text-blue-800 rounded-lg hover:bg-blue-50 font-medium shadow-md"
                >
                  View Services
                </button>
              </div>
            </motion.div>
            <motion.div
              className="md:w-1/2 mt-12 md:mt-0 flex justify-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isHeroInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.7 }}
            >
              <img
                src="/images/doctor.png"
                alt="Healthcare"
                className="w-80 h-80 md:w-96 md:h-96 object-cover rounded-full shadow-2xl border-8 border-white"
              />
            </motion.div>
          </div>
        </section>

        {/* Services */}
        <section id="services" ref={servicesRef} className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Medical Services</h2>
              <div className="w-20 h-1 bg-blue-700 mx-auto mb-6"></div>
              <p className="text-gray-600 max-w-2xl mx-auto">
                We provide comprehensive healthcare services for the entire family.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service, index) => (
                <motion.div
                  key={index}
                  className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow border border-gray-100"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="text-4xl mb-4">{service.icon}</div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">{service.title}</h3>
                  <p className="text-gray-700 mb-4">{service.description}</p>
                  <button
                    onClick={() => setSelectedService(service)}
                    className="text-blue-700 hover:text-blue-900 font-medium flex items-center"
                  >
                    Learn more
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" ref={aboutRef} className="py-16 bg-blue-50">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flexRow items-center gap-12">
              <motion.div
                className="md:w-1/2"
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold text-gray-900 mb-6">About Khushi Clinic</h2>
                <div className="w-20 h-1 bg-blue-700 mb-6"></div>
                <p className="text-gray-700 mb-4">
                  Founded in 2010, Khushi Clinic has been providing compassionate, high-quality healthcare to our community for over a decade.
                </p>
                <p className="text-gray-700 mb-6">
                  Our team of experienced healthcare professionals is dedicated to delivering personalized care using the latest medical advancements.
                </p>
                <button className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium">
                  Learn More About Us
                </button>
              </motion.div>
              <motion.div
                className="md:w-1/2"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <img
                  src="/images/clinicone.jpg"
                  alt="clinicone"
                  className="rounded-2xl shadow-xl w-full"
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Khushi Clinic</h2>
              <div className="w-20 h-1 bg-blue-700 mx-auto mb-6"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="bg-white border border-blue-100 rounded-2xl p-6 text-center shadow-md hover:shadow-xl transition-shadow"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">{feature.title}</h3>
                  <p className="text-gray-700">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Doctors Section */}
        <section id="doctors" ref={doctorsRef} className="py-16 bg-blue-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Medical Team</h2>
              <div className="w-20 h-1 bg-blue-700 mx-auto mb-6"></div>
            </div>

            {/* 🍕 SHOW LOADING STATE */}
            {doctorsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading our medical team...</p>
              </div>
            ) : doctorsError ? (
              /* 🍕 SHOW ERROR STATE */
              <div className="text-center py-12">
                <div className="text-6xl mb-4">😟</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Unable to Load Doctors</h3>
                <p className="text-gray-600 mb-4">{doctorsError}</p>
                <button
                  onClick={loadDoctors}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : doctors.length === 0 ? (
              /* 🍕 SHOW EMPTY STATE */
              <div className="text-center py-12">
                <div className="text-6xl mb-4">👨‍⚕️</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Doctors Available</h3>
                <p className="text-gray-600">Please check back later</p>
              </div>
            ) : (
              /* 🍕 SHOW DOCTORS FROM BACKEND */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {doctors.map((doctor, index) => (
                  <motion.div
                    key={doctor.id} // Use doctor.id from backend
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-gray-100"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    {/* Image Container */}
                    <div className="h-48 bg-gray-50 overflow-hidden flex items-center justify-center p-2">
                      <img
                        src={doctor.image || "/images/doctor-placeholder.jpg"}
                        alt={doctor.name}
                        className="w-32 h-32 object-cover rounded-full border-4 border-white shadow-md cursor-pointer"
                        onClick={() => setSelectedDoctor(doctor)}
                        onError={(e) => {
                          // If image fails to load, show placeholder
                          e.target.src = "/images/doctor-placeholder.jpg";
                        }}
                      />
                    </div>

                    {/* Doctor Info */}
                    <div className="p-4 text-center">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{doctor.name}</h3>
                      <p className="text-blue-700 text-sm font-medium mb-1">{doctor.specialty}</p>
                      <p className="text-gray-600 text-xs mb-3">
                        Experience: {doctor.experience_years || doctor.experience}
                      </p>
                      <button
                        onClick={() => setSelectedDoctor(doctor)}
                        className="w-full px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                      >
                        View Profile
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" ref={testimonialsRef} className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Patient Testimonials</h2>
              <div className="w-20 h-1 bg-blue-700 mx-auto mb-6"></div>
            </div>

            <div className="max-w-4xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={testimonialIndex}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5 }}
                  className="bg-blue-50 rounded-2xl p-8 shadow-md"
                >
                  <div className="flex items-center mb-4">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-5 h-5 ${i < testimonials[testimonialIndex].rating ? 'text-yellow-400' : 'text-gray-300'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-gray-700 text-lg italic mb-6">"{testimonials[testimonialIndex].text}"</p>
                  <p className="text-gray-900 font-semibold">- {testimonials[testimonialIndex].name}</p>
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-center mt-8 space-x-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setTestimonialIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${testimonialIndex === index ? 'bg-blue-700' : 'bg-gray-300'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-r from-blue-800 to-blue-600 text-white text-center">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold mb-4">Ready to Take Control of Your Health?</h2>
            <p className="text-lg mb-6 max-w-2xl mx-auto text-blue-100">
              Schedule your appointment today and experience compassionate care from our dedicated team.
            </p>
            <button
              onClick={handleAppointmentClick}
              className="px-8 py-3.5 bg-white text-blue-800 rounded-lg font-medium hover:bg-blue-50 shadow-lg transition-colors"
            >
              Book Your Appointment Now
            </button>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" ref={contactRef} className="py-16 bg-blue-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Contact Us</h2>
              <div className="w-20 h-1 bg-blue-700 mx-auto mb-6"></div>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-2xl p-8 shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-6 text-gray-900">Clinic Information</h3>

                    <div className="space-y-6">
                      <div className="flex items-start">
                        <div className="text-blue-700 mr-4 mt-1">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 mb-1">Address</p>
                          <p className="text-gray-700">123 Health Street, Medical District</p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <div className="text-blue-700 mr-4">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 mb-1">Phone</p>
                          <p className="text-gray-700">(123) 456-7890</p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <div className="text-blue-700 mr-4">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 mb-1">Email</p>
                          <p className="text-gray-700">info@khushiclinic.com</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold mb-6 text-gray-900">Send Us a Message</h3>
                    <form className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Your email"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                        <textarea
                          rows="3"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Your message"
                        ></textarea>
                      </div>
                      <button
                        type="submit"
                        className="w-full px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-medium"
                      >
                        Send Message
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-blue-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                Khushi Clinic
              </h3>
              <p className="text-blue-200">Providing compassionate healthcare for over a decade.</p>
            </div>

            <div>
              <h4 className="text-lg font-medium mb-4">Quick Links</h4>
              <ul className="space-y-2">
                {["Home", "Services", "About", "Doctors", "Contact"].map((item) => (
                  <li key={item}>
                    <a href={`#${item.toLowerCase()}`} className="text-blue-200 hover:text-white transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-medium mb-4">Services</h4>
              <ul className="space-y-2">
                {services.slice(0, 4).map((service) => (
                  <li key={service.title}>
                    <a href="#services" className="text-blue-200 hover:text-white transition-colors text-sm">
                      {service.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-medium mb-4">Hours</h4>
              <p className="text-blue-200 text-sm">Monday-Friday: 8:00 AM - 6:00 PM</p>
              <p className="text-blue-200 text-sm">Saturday: 9:00 AM - 2:00 PM</p>
              <p className="text-blue-200 text-sm">Sunday: Closed</p>
            </div>
          </div>

          <div className="border-t border-blue-800 mt-8 pt-8 text-center text-blue-300">
            <p>© {new Date().getFullYear()} Khushi Clinic. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}