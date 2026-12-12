import time
from app.db.session import SessionLocal
from app.models.user import User
from app.core.security import hash_password

# CRITICAL: Import all models so SQLAlchemy can resolve the relationships
from app.models.event import Event
from app.models.booking import Booking

def seed_admin():
    print("⏳ Seeding admin...")
    time.sleep(1)
    
    ADMIN_EMAIL = "admin@gmail.com"
    ADMIN_PASSWORD = "admin123"

    db = SessionLocal()
    try:
        existing_admin = db.query(User).filter(User.email == ADMIN_EMAIL).first()

        if existing_admin:
            print(f"✅ Admin user already exists: {ADMIN_EMAIL}")
        else:
            admin = User(
                name="Admin",
                email=ADMIN_EMAIL,
                password_hash=hash_password(ADMIN_PASSWORD),
                role="admin",
            )
            db.add(admin)
            db.commit()
            print(f"Admin user created successfully: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
    except Exception as e:
        print(f"❌ Error seeding admin: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_admin()