
from typing import Any
import uuid

from sqlalchemy.orm import Session

from app.models.health_assessment import HealthAssessment
from app.schemas.health_assessment import HealthAssessmentCreate


def calculate_bmi(weight_kg: float, height_cm: float) -> float:
    if weight_kg <= 0 or height_cm <= 0:
        raise ValueError("Weight and height must be positive")

    height_m = height_cm / 100
    return round(weight_kg / (height_m ** 2), 2)


def get_bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "Underweight"
    elif bmi < 25:
        return "Normal"
    elif bmi < 30:
        return "Overweight"
    return "Obesity"


def calculate_wellness_score(data: Any, bmi: float) -> dict:
    # Adult-oriented educational indicator only.
    if data.age < 18:
        return {
            "score": None,
            "coverage_percent": 0,
            "interpretation": "Age-specific assessment required",
            "components": {},
            "version": "1.0",
        }

    components = {}
    weights = {
        "bmi": 20,
        "blood_pressure": 25,
        "heart_rate": 15,
        "sleep": 20,
        "activity": 20,
    }

    # BMI indicator
    if 18.5 <= bmi < 25:
        components["bmi"] = 100
    elif 25 <= bmi < 30:
        components["bmi"] = 80
    elif 17 <= bmi < 18.5:
        components["bmi"] = 75
    elif 30 <= bmi < 35:
        components["bmi"] = 60
    elif bmi < 17:
        components["bmi"] = 50
    else:
        components["bmi"] = 45

    # Blood pressure indicator
    if data.systolic_bp is not None and data.diastolic_bp is not None:
        systolic = data.systolic_bp
        diastolic = data.diastolic_bp

        if systolic < 90 or diastolic < 60:
            components["blood_pressure"] = 60
        elif systolic < 120 and diastolic < 80:
            components["blood_pressure"] = 100
        elif systolic < 130 and diastolic < 80:
            components["blood_pressure"] = 90
        elif systolic < 140 and diastolic < 90:
            components["blood_pressure"] = 75
        elif systolic < 160 and diastolic < 100:
            components["blood_pressure"] = 55
        else:
            components["blood_pressure"] = 35

    # Resting heart rate indicator
    if data.heart_rate is not None:
        if 60 <= data.heart_rate <= 100:
            components["heart_rate"] = 100
        elif 50 <= data.heart_rate < 60 or 101 <= data.heart_rate <= 110:
            components["heart_rate"] = 75
        else:
            components["heart_rate"] = 50

    # Sleep duration indicator
    if data.sleep_hours is not None:
        if 7 <= data.sleep_hours <= 9:
            components["sleep"] = 100
        elif 6 <= data.sleep_hours < 7 or 9 < data.sleep_hours <= 10:
            components["sleep"] = 80
        elif 5 <= data.sleep_hours < 6 or 10 < data.sleep_hours <= 11:
            components["sleep"] = 60
        else:
            components["sleep"] = 40

    # Activity indicator
    activity_scores = {
        "sedentary": 40,
        "light": 60,
        "moderate": 80,
        "active": 90,
        "very_active": 100,
    }

    if data.activity_level:
        components["activity"] = activity_scores[data.activity_level]

    available_weight = sum(weights[key] for key in components)
    weighted_score = sum(
        components[key] * weights[key] for key in components
    )

    score = round(weighted_score / available_weight) if available_weight else None
    coverage = available_weight

    if score is None:
        interpretation = "Insufficient data"
    elif score >= 85:
        interpretation = "Positive wellness indicators"
    elif score >= 70:
        interpretation = "Generally positive indicators"
    elif score >= 50:
        interpretation = "Some indicators need attention"
    else:
        interpretation = "Several indicators need attention"

    return {
        "score": score,
        "coverage_percent": coverage,
        "interpretation": interpretation,
        "components": components,
        "version": "1.0",
    }


def create_health_assessment(
    db: Session,
    user_id: uuid.UUID,
    data: HealthAssessmentCreate,
    bmi: float,
) -> HealthAssessment:

    wellness_score = calculate_wellness_score(data, bmi)

    assessment = HealthAssessment(
        user_id=user_id,
        assessment_data={
            **data.model_dump(),
            "bmi": bmi,
            "bmi_category": get_bmi_category(bmi),
            "wellness_score": wellness_score,
        },
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment
