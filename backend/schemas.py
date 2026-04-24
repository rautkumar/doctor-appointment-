from datetime import date
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator, ConfigDict


# Base configuration for all schemas
class BaseSchema(BaseModel):
    class Config:
        from_attributes = True  # Enables ORM mode (previously orm_mode=True)
        extra = "forbid"  # Prevents extra fields during model initialization


# User related schemas
class UserBase(BaseSchema):
    username: str
    email: EmailStr


class UserCreate(UserBase):
    password: str


class UserOut(UserBase):
    id: int


class UserLogin(BaseSchema):
    email: EmailStr
    password: str


class Token(BaseSchema):
    access_token: str
    refresh_token: str
    token_type: str


# Patient related schemas
class PatientBase(BaseSchema):
    name: str
    age: int
    gender: str
    phone: str
    email: EmailStr
    insurance: Optional[str] = None


class PatientCreate(PatientBase):
    pass


class PatientOut(PatientBase):
    id: int


class PatientUpdate(BaseSchema):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    insurance: Optional[str] = None


# Doctor related schemas
class DoctorBase(BaseSchema):
    model_config = ConfigDict(from_attributes=True)
    name: str
    specialty: str
    email: EmailStr
    phone: str
    image: Optional[str] = None
    experience: Optional[str] = None
    availability: Optional[str] = None
    rating: Optional[float] = None
    education: Optional[str] = None
    languages: Optional[str] = None
    bio: Optional[str] = None
    
    @field_validator('email')
    def validate_email(cls, v):
        if "@" not in v:
            raise ValueError("Email must contain @ symbol")
        return v


class DoctorCreate(DoctorBase):
    pass


class DoctorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)  # Enables ORM mode
    
    id: int
    name: str
    specialty: str
    email: str  # Changed from EmailStr to handle existing invalid data
    phone: str
    image: Optional[str] = None
    experience: Optional[str] = None
    availability: Optional[str] = None
    rating: Optional[float] = None
    education: Optional[str] = None
    languages: Optional[str] = None
    bio: Optional[str] = None
    user_id: Optional[int] = None  # Added to prevent extra_forbidden error

    @field_validator('email')
    def validate_email(cls, v):
        if "@" not in v:
            return f"invalid_{v}@example.com"  # Temporary fix for invalid emails
        return v


class DoctorUpdate(BaseSchema):
    name: Optional[str] = None
    specialty: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    image: Optional[str] = None
    experience: Optional[str] = None
    availability: Optional[str] = None
    rating: Optional[float] = None
    education: Optional[str] = None
    languages: Optional[str] = None
    bio: Optional[str] = None


class DoctorSearch(BaseSchema):
    name: Optional[str] = None
    specialty: Optional[str] = None
    min_experience: Optional[int] = None
    max_experience: Optional[int] = None
    min_rating: Optional[float] = None
    language: Optional[str] = None
    available_on: Optional[date] = None
    education: Optional[str] = None


# Appointment related schemas
class AppointmentBase(BaseSchema):
    patient_id: int
    doctor_id: int
    date: date
    time: str
    patient_name: str
    doctor_name: str
    patient_phone: str
    patient_email: EmailStr
    reason: str
    patient_age: str
    patient_gender: str
    patient_insurance: Optional[str] = None
    notes: Optional[str] = None
    status: str = "scheduled"  # scheduled, completed, cancelled, no-show


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseSchema):
    date: Optional[date] = None
    time: Optional[str] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None


class AppointmentOut(AppointmentBase):
    id: int