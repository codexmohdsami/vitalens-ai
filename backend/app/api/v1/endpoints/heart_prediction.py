
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.heart_prediction import (
    HeartPredictionRequest,
    HeartPredictionResponse,
)
from app.services.heart_prediction import predict_heart_disease


router = APIRouter(
    prefix="/heart-predictions",
    tags=["Heart Disease Prediction"],
)


@router.post(
    "/",
    response_model=HeartPredictionResponse,
    status_code=status.HTTP_200_OK,
)
def create_heart_prediction(
    data: HeartPredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return predict_heart_disease(
            db=db,
            user_id=current_user.id,
            data=data,
        )

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Heart prediction could not be completed.",
        )
