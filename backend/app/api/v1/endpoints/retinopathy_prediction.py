
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import PredictionRecord, User
from app.services.ml.retinopathy import predict_retinopathy


router = APIRouter(
    prefix="/retinopathy-predictions",
    tags=["Retinopathy Prediction"],
)

MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png"}


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_retinopathy_prediction(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG and PNG images are allowed.",
        )

    image_bytes = await file.read(MAX_FILE_SIZE + 1)

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty.",
        )

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 10 MB.",
        )

    try:
        result = predict_retinopathy(image_bytes)
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Retinopathy prediction failed.",
        ) from exc

    record = PredictionRecord(
        user_id=current_user.id,
        model_type="retinopathy",
        input_data={
            "filename": file.filename,
            "content_type": file.content_type,
            "file_size_bytes": len(image_bytes),
        },
        prediction_result=result,
        model_version=result["model_version"],
    )

    try:
        db.add(record)
        db.commit()
        db.refresh(record)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save prediction history.",
        )

    return {
        "id": str(record.id),
        **result,
    }
