
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.health_assessment import (
    HealthAssessmentCreate,
    HealthAssessmentResponse,
)
from app.services.health_assessment import (
    calculate_bmi,
    create_health_assessment,
)


router = APIRouter(
    prefix="/health-assessments",
    tags=["Health Assessment"],
)


@router.post(
    "/",
    response_model=HealthAssessmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_assessment(
    data: HealthAssessmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bmi = calculate_bmi(data.weight_kg, data.height_cm)

    assessment = create_health_assessment(
        db=db,
        user_id=current_user.id,
        data=data,
        bmi=bmi,
    )

    return HealthAssessmentResponse(
        id=str(assessment.id),
        age=data.age,
        bmi=bmi,
        health_data=assessment.assessment_data,
    )
