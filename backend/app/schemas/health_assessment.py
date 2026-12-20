
from typing import Literal

from pydantic import BaseModel, Field


class HealthAssessmentCreate(BaseModel):
    age: int = Field(ge=1, le=120)
    sex: Literal["male", "female", "other"]

    height_cm: float = Field(gt=0, le=250)
    weight_kg: float = Field(gt=0, le=350)

    systolic_bp: int | None = Field(default=None, ge=50, le=300)
    diastolic_bp: int | None = Field(default=None, ge=30, le=200)
    heart_rate: int | None = Field(default=None, ge=20, le=250)

    activity_level: Literal[
        "sedentary",
        "light",
        "moderate",
        "active",
        "very_active",
    ] | None = None

    sleep_hours: float | None = Field(default=None, ge=0, le=24)


class HealthAssessmentResponse(BaseModel):
    id: str
    age: int
    bmi: float
    health_data: dict

