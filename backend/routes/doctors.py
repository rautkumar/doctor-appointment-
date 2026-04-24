from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from models import Doctor
from schemas import DoctorCreate, DoctorOut, DoctorUpdate, DoctorSearch
from database import get_db
from typing import List, Optional
from datetime import datetime
from pydantic import ValidationError

router = APIRouter(prefix="/api/doctors", tags=["Doctors"])

# Helper function to validate doctor data
def validate_doctor_data(doctor_data):
    try:
        return DoctorOut.model_validate(doctor_data.__dict__)
    except ValidationError as e:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid doctor data: {str(e)}"
        )

# Create - POST
@router.post("/", response_model=DoctorOut, status_code=201)
def create_doctor(doctor: DoctorCreate, db: Session = Depends(get_db)):
    existing_doctor = db.query(Doctor).filter(Doctor.email == doctor.email).first()
    if existing_doctor:
        raise HTTPException(
            status_code=400,
            detail="A doctor with this email already exists"
        )
    
    db_doctor = Doctor(**doctor.model_dump())
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return validate_doctor_data(db_doctor)

# Read All - GET (with search and pagination)
@router.get("/", response_model=List[DoctorOut])
def get_doctors(
    skip: int = 0,
    limit: int = Query(100, le=1000),
    specialty: Optional[str] = None,
    name: Optional[str] = None,
    min_rating: Optional[float] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Doctor)
    
    if specialty:
        query = query.filter(Doctor.specialty.ilike(f"%{specialty}%"))
    if name:
        query = query.filter(Doctor.name.ilike(f"%{name}%"))
    if min_rating is not None:
        query = query.filter(Doctor.rating >= min_rating)
    
    doctors = query.offset(skip).limit(limit).all()
    return [validate_doctor_data(doc) for doc in doctors]

# Search Doctors - POST
@router.post("/search", response_model=List[DoctorOut])
def search_doctors(
    search_params: DoctorSearch,
    skip: int = 0,
    limit: int = Query(100, le=1000),
    db: Session = Depends(get_db)
):
    query = db.query(Doctor)
    
    if search_params.specialties:
        query = query.filter(Doctor.specialty.in_(search_params.specialties))
    if search_params.name:
        query = query.filter(Doctor.name.ilike(f"%{search_params.name}%"))
    if search_params.min_rating is not None:
        query = query.filter(Doctor.rating >= search_params.min_rating)
    if search_params.available_from and search_params.available_to:
        query = query.filter(
            Doctor.available_days.contains(search_params.available_from.strftime("%A")) |
            Doctor.available_days.contains(search_params.available_to.strftime("%A"))
        )
    if search_params.languages:
        query = query.filter(Doctor.languages.overlap(search_params.languages))
    
    doctors = query.offset(skip).limit(limit).all()
    return [validate_doctor_data(doc) for doc in doctors]

# Read One - GET
@router.get("/{doctor_id}", response_model=DoctorOut)
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return validate_doctor_data(doctor)

# Update - PUT
@router.put("/{doctor_id}", response_model=DoctorOut)
def update_doctor(
    doctor_id: int, 
    doctor_data: DoctorUpdate, 
    db: Session = Depends(get_db)
):
    db_doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    if doctor_data.email and doctor_data.email != db_doctor.email:
        existing_doctor = db.query(Doctor).filter(Doctor.email == doctor_data.email).first()
        if existing_doctor:
            raise HTTPException(
                status_code=400,
                detail="A doctor with this email already exists"
            )
    
    for field, value in doctor_data.model_dump(exclude_unset=True).items():
        setattr(db_doctor, field, value)
    
    db.commit()
    db.refresh(db_doctor)
    return validate_doctor_data(db_doctor)

# Partial Update - PATCH
@router.patch("/{doctor_id}", response_model=DoctorOut)
def partial_update_doctor(
    doctor_id: int, 
    doctor_data: DoctorUpdate, 
    db: Session = Depends(get_db)
):
    return update_doctor(doctor_id, doctor_data, db)

# Delete - DELETE
@router.delete("/{doctor_id}", status_code=204)
def delete_doctor(doctor_id: int, db: Session = Depends(get_db)):
    db_doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    db.delete(db_doctor)
    db.commit()
    return None

# Get featured doctors
@router.get("/featured", response_model=List[DoctorOut])
def get_featured_doctors(
    limit: int = Query(5, le=20),
    db: Session = Depends(get_db)
):
    doctors = (
        db.query(Doctor)
        .order_by(Doctor.rating.desc(), Doctor.experience_years.desc())
        .limit(limit)
        .all()
    )
    return [validate_doctor_data(doc) for doc in doctors]