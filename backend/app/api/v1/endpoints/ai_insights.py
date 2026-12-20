
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import AIInsight
from app.models.user import User
from app.schemas.ai_insight import (
    AIInsightResponse,
    AIInsightListResponse,
    AIInsightGenerationResponse,
    AIInsightReadUpdate,
)
from app.services.ai_insights import generate_ai_insights


router = APIRouter(
    prefix="/ai-insights",
    tags=["AI Insights"],
)


def serialize_insight(insight):
    return AIInsightResponse(
        id=str(insight.id),
        title=insight.title,
        insight_type=insight.insight_type,
        content=insight.content,
        severity=insight.severity,
        is_read=insight.is_read,
        created_at=insight.created_at,
    )


# Generate AI Insights
@router.post(
    "/generate",
    response_model=AIInsightGenerationResponse,
)
def create_ai_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    insights = generate_ai_insights(db, current_user.id)

    return AIInsightGenerationResponse(
        message="AI insights generation completed.",
        generated_count=len(insights),
        insights=[
            serialize_insight(insight)
            for insight in insights
        ],
    )


# Get Unread Insights Count
@router.get("/unread-count")
def get_unread_insights_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count = db.scalar(
        select(func.count(AIInsight.id)).where(
            AIInsight.user_id == current_user.id,
            AIInsight.is_read.is_(False),
        )
    ) or 0

    return {
        "unread_count": count
    }


# Mark All Insights as Read
@router.patch("/mark-all-read")
def mark_all_insights_as_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = select(AIInsight).where(
        AIInsight.user_id == current_user.id,
        AIInsight.is_read.is_(False),
    )

    insights = db.scalars(statement).all()

    try:
        for insight in insights:
            insight.is_read = True

        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update insights.",
        )

    return {
        "message": "All insights marked as read.",
        "updated_count": len(insights),
    }


# Get AI Insights with Pagination
@router.get(
    "/",
    response_model=AIInsightListResponse,
)
def get_ai_insights(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    unread_only: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    filters = [AIInsight.user_id == current_user.id]

    if unread_only:
        filters.append(AIInsight.is_read.is_(False))

    total = db.scalar(
        select(func.count(AIInsight.id)).where(*filters)
    ) or 0

    statement = (
        select(AIInsight)
        .where(*filters)
        .order_by(AIInsight.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    records = db.scalars(statement).all()

    return AIInsightListResponse(
        total=total,
        page=page,
        page_size=page_size,
        insights=[
            serialize_insight(record)
            for record in records
        ],
    )


# Mark Single Insight as Read / Unread
@router.patch(
    "/{insight_id}/read",
    response_model=AIInsightResponse,
)
def update_ai_insight_read_status(
    insight_id: UUID,
    data: AIInsightReadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = select(AIInsight).where(
        AIInsight.id == insight_id,
        AIInsight.user_id == current_user.id,
    )

    insight = db.scalar(statement)

    if insight is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="AI insight not found.",
        )

    insight.is_read = data.is_read

    try:
        db.commit()
        db.refresh(insight)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update AI insight.",
        )

    return serialize_insight(insight)
