# scripts/fix_doctor_emails.py
from sqlalchemy.orm import Session
from database import get_db, engine
from models import Doctor

def fix_invalid_emails():
    db = Session(engine)
    
    # Find doctors with invalid emails
    invalid_doctors = db.query(Doctor).filter(
        ~Doctor.email.contains("@")
    ).all()
    
    for doctor in invalid_doctors:
        # Create a placeholder email if invalid
        if "@" not in doctor.email:
            doctor.email = f"fixed_{doctor.id}@example.com"
    
    db.commit()
    print(f"Fixed {len(invalid_doctors)} doctor emails")

if __name__ == "__main__":
    fix_invalid_emails()