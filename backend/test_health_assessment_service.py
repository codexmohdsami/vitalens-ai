
from app.db.database import SessionLocal
from app.services.auth import create_user
from app.services.health_assessment import (
    calculate_bmi,
    create_health_assessment,
)
from app.schemas.health_assessment import HealthAssessmentCreate


db = SessionLocal()
test_email = "health-test@vitalens.local"
user = None
assessment = None

try:
    user = create_user(
        db,
        "Health Test User",
        test_email,
        "TestPass123!",
    )

    data = HealthAssessmentCreate(
        age=22,
        sex="male",
        height_cm=175,
        weight_kg=75,
        systolic_bp=120,
        diastolic_bp=80,
        heart_rate=72,
        activity_level="moderate",
        sleep_hours=8,
    )

    bmi = calculate_bmi(data.weight_kg, data.height_cm)

    assessment = create_health_assessment(
        db,
        user.id,
        data,
        bmi,
    )

    print("User created:", user.id is not None)
    print("Assessment saved:", assessment.id is not None)
    print("BMI stored:", assessment.assessment_data["bmi"])
    print("User ID linked:", assessment.user_id == user.id)

finally:
    if assessment:
        db.delete(assessment)

    if user:
        db.delete(user)

    db.commit()
    db.close()

print("Test data cleanup: successful")
