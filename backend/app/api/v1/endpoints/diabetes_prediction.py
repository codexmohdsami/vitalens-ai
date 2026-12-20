
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.diabetes_prediction import (
    DiabetesPredictionRequest,
    DiabetesPredictionResponse,
)
from app.services.diabetes_prediction import predict_diabetes


router = APIRouter(
    prefix="/diabetes-predictions",
    tags=["Diabetes Prediction"],
)


@router.post("/", response_model=DiabetesPredictionResponse)
def submit_diabetes_prediction(
    data: DiabetesPredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return predict_diabetes(
        db=db,
        user_id=current_user.id,
        data=data,
    )
