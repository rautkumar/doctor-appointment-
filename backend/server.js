// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Mock database (replace with real database in production)
let patients = [
  {
    id: '1',
    patientName: 'John Doe',
    age: 35,
    gender: 'male',
    phone: '+1234567890',
    email: 'john@example.com',
    insurance: 'HealthPlus'
  }
];

let appointments = [];
let doctors = [
  {
    id: '1',
    name: 'Dr. Sarah Johnson',
    specialty: 'Cardiology',
    image: '/doctor1.jpg',
    rating: 4.8,
    experience: '10 years',
    availability: 'Mon-Fri, 9am-5pm',
    languages: 'English, Spanish'
  }
];

// Get patient information endpoint
app.get('/api/patients/:email', (req, res) => {
  try {
    const patient = patients.find(p => p.email === req.params.email);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }
    res.json({ success: true, patient });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch patient data' });
  }
});

// Create appointment endpoint
app.post('/api/appointments', (req, res) => {
  try {
    const newAppointment = {
      id: Date.now().toString(),
      ...req.body,
      status: 'upcoming',
      createdAt: new Date().toISOString()
    };
    
    appointments.push(newAppointment);
    
    res.status(201).json({
      success: true,
      message: 'Appointment has been booked successfully',
      appointment: newAppointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to book appointment',
      error: error.message
    });
  }
});

// Other endpoints (doctors, appointments) remain the same...

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});