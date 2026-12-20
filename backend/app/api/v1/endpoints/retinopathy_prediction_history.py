
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import PredictionRecord
from app.models.user import User
from app.schemas.prediction_history import (
    PredictionHistoryItem,
    PredictionHistoryResponse,
)


router = APIRouter(
    prefix="/retinopathy-predictions/history",
    tags=["Retinopathy Prediction History"],
)


@router.get("/", response_model=PredictionHistoryResponse)
def get_retinopathy_prediction_history(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    filters = (
        PredictionRecord.user_id == current_user.id,
        PredictionRecord.model_type == "retinopathy",
    )

    total = db.scalar(
        select(func.count(PredictionRecord.id)).where(*filters)
    ) or 0

    statement = (
        select(PredictionRecord)
        .where(*filters)
        .order_by(PredictionRecord.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    records = db.scalars(statement).all()

    predictions = [
        PredictionHistoryItem(
            id=str(record.id),
            model_type=record.model_type,
            input_data=record.input_data,
            prediction_result=record.prediction_result,
            model_version=record.model_version,
            created_at=record.created_at,
        )
        for record in records
    ]

    return PredictionHistoryResponse(
        total=total,
        page=page,
        page_size=page_size,
        predictions=predictions,
    )


@router.get(
    "/{prediction_id}",
    response_model=PredictionHistoryItem,
)
def get_retinopathy_prediction_detail(
    prediction_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = select(PredictionRecord).where(
        PredictionRecord.id == prediction_id,
        PredictionRecord.user_id == current_user.id,
        PredictionRecord.model_type == "retinopathy",
    )

    record = db.scalar(statement)

    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Retinopathy prediction record not found",
        )

    return PredictionHistoryItem(
        id=str(record.id),
        model_type=record.model_type,
        input_data=record.input_data,
        prediction_result=record.prediction_result,
        model_version=record.model_version,
        created_at=record.created_at,
    )
