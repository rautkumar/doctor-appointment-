from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models import Appointment, Doctor, Patient
from schemas import AppointmentCreate, AppointmentOut
from database import get_db
from typing import List
from datetime import datetime

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])

@router.get("/", response_model=List[AppointmentOut])
def get_appointments(db: Session = Depends(get_db)):
    """Get all appointments"""
    appointments = db.query(Appointment).all()
    return appointments

@router.post("/", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def create_appointment(appointment: AppointmentCreate, db: Session = Depends(get_db)):
    """
    Create a new appointment
    - Checks if doctor exists
    - Creates patient if doesn't exist
    - Creates appointment
    """
    # Check if doctor exists
    db_doctor = db.query(Doctor).filter(Doctor.id == appointment.doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Check if patient exists (or create new one)
    db_patient = db.query(Patient).filter(Patient.id == appointment.patient_id).first()
    if not db_patient:
        # Create new patient if not exists
        db_patient = Patient(
            id=appointment.patient_id,
            name=appointment.patientName,
            age=appointment.age
        )
        db.add(db_patient)
        db.commit()
        db.refresh(db_patient)

    # Create appointment
    db_appointment = Appointment(
        patient_id=db_patient.id,
        doctor_id=appointment.doctor_id,
        date_time=datetime.strptime(f"{appointment.date} {appointment.time}", "%Y-%m-%d %H:%M"),
        notes=appointment.notes,
        status="scheduled"
    )
    
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    
    return {
        "id": db_appointment.id,
        "patient_id": db_appointment.patient_id,
        "doctor_id": db_appointment.doctor_id,
        "date": appointment.date,
        "time": appointment.time,
        "notes": appointment.notes,
        "status": "scheduled",
        "patientName": db_patient.name,
        "age": db_patient.age,
        "message": "Appointment booked successfully!"
    }

@router.delete("/{appointment_id}")
def delete_appointment(appointment_id: int, db: Session = Depends(get_db)):
    """Cancel an appointment by ID"""
    db_appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not db_appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    db.delete(db_appointment)
    db.commit()
    
    return {"message": "Appointment cancelled successfully"}