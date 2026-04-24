from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

Base = declarative_base()

def get_database_url():
    """Get the PostgreSQL database URL from environment variables."""
    DB_USER = os.getenv("POSTGRESQL_USER")
    DB_PASSWORD = os.getenv("POSTGRESQL_PASSWORD")
    DB_HOST = os.getenv("POSTGRESQL_HOST")
    DB_PORT = os.getenv("POSTGRESQL_PORT")
    DB_NAME = os.getenv("POSTGRESQL_DB")
    
    if not all([DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME]):
        raise ValueError("Missing required PostgreSQL environment variables")
    
    return f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

def create_db_engine():
    """Create and configure the database engine."""
    database_url = get_database_url()
    engine = create_engine(
        database_url,
        pool_pre_ping=True,  
        pool_size=10,       
        max_overflow=20  
    )
    return engine

# Create engine and session
engine = create_db_engine()
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False  # Optional: control when instances expire
)

def get_db():
    """Dependency to get DB session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()