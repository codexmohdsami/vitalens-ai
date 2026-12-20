
from app.db.database import SessionLocal
from app.services.auth import (
    create_user,
    get_user_by_email,
    authenticate_user,
)

db = SessionLocal()
test_email = "auth-test@vitalens.local"

try:
    existing = get_user_by_email(db, test_email)
    if existing:
        db.delete(existing)
        db.commit()

    user = create_user(
        db,
        full_name="Test User",
        email=test_email,
        password="TestPass123!",
    )

    print("User creation:", user.id is not None)
    print("User lookup:", get_user_by_email(db, test_email) is not None)
    print("Correct login:", authenticate_user(
        db, test_email, "TestPass123!"
    ) is not None)
    print("Wrong password:", authenticate_user(
        db, test_email, "WrongPass123!"
    ) is None)

finally:
    test_user = get_user_by_email(db, test_email)
    if test_user:
        db.delete(test_user)
        db.commit()

    db.close()

print("Test user cleanup: successful")
