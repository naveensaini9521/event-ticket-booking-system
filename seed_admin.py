import os
import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add backend to path so we can import the app modules
sys.path.append(os.path.join(os.path.dirname(__file__), "backend"))

from backend.app.core.config import settings
from backend.app.core.security import hash_password
from backend.app.db.base import Base

# CRITICAL: Import all models so SQLAlchemy can resolve relationships
from backend.app.models.user import User
from backend.app.models.event import Event
from backend.app.models.booking import Booking

def seed_admin():
    print("⏳ Connecting to database...")
    
    # Explicit credentials as requested
    ADMIN_NAME = "Admin"
    ADMIN_EMAIL = "admin@gmail.com"
    ADMIN_PASSWORD = "admin123"

    try:
        # Connect to localhost:5433 (the Docker exposed port)
        engine = create_engine(settings.DATABASE_URL)
        SessionLocal = sessionmaker(bind=engine)
        db = SessionLocal()

        existing_admin = db.query(User).filter(User.email == ADMIN_EMAIL).first()

        if existing_admin:
            print(f"✅ Admin user already exists: {ADMIN_EMAIL}")
        else:
            admin = User(
                name=ADMIN_NAME,
                email=ADMIN_EMAIL,
                password_hash=hash_password(ADMIN_PASSWORD),
                role="admin",
            )
            db.add(admin)
            db.commit()
            print(f"🚀 Admin user created successfully!")
            print(f"   Email: {ADMIN_EMAIL}")
            print(f"   Password: {ADMIN_PASSWORD}")

        db.close()
    except Exception as e:
        print(f"❌ Error seeding admin: {e}")
        sys.exit(1)

if __name__ == "__main__":
    seed_admin()