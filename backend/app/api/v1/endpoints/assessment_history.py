
from uuid import UUID

from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.health_assessment import HealthAssessment


router = APIRouter(
    prefix="/health-assessments",
    tags=["Health Assessment"]
)


# Get paginated assessment history
@router.get("/history")
def get_assessment_history(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count_statement = (
        select(func.count())
        .select_from(HealthAssessment)
        .where(HealthAssessment.user_id == current_user.id)
    )

    total_count = db.scalar(count_statement)

    offset = (page - 1) * page_size

    statement = (
        select(HealthAssessment)
        .where(HealthAssessment.user_id == current_user.id)
        .order_by(HealthAssessment.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )

    assessments = db.scalars(statement).all()

    return {
        "total": total_count,
        "page": page,
        "page_size": page_size,
        "assessments": [
            {
                "id": str(item.id),
                "health_data": item.assessment_data,
                "created_at": item.created_at,
            }
            for item in assessments
        ],
    }


# Get a single assessment by ID
@router.get("/{assessment_id}")
def get_assessment_by_id(
    assessment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        select(HealthAssessment)
        .where(
            HealthAssessment.id == assessment_id,
            HealthAssessment.user_id == current_user.id,
        )
    )

    assessment = db.scalar(statement)

    if assessment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Health assessment not found",
        )

    return {
        "id": str(assessment.id),
        "health_data": assessment.assessment_data,
        "created_at": assessment.created_at,
    }
