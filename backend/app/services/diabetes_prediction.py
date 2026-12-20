
import json
from pathlib import Path
from uuid import UUID

import joblib
import pandas as pd
from sqlalchemy.orm import Session

from app.models import PredictionRecord


BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = (
    BASE_DIR / "app" / "ml" / "models"
    / "diabetes_model.joblib"
)

THRESHOLD_PATH = (
    BASE_DIR / "app" / "ml" / "models"
    / "diabetes_threshold.json"
)

_model = None
_threshold_config = None


def load_diabetes_model():
    global _model, _threshold_config

    if _model is None:
        _model = joblib.load(MODEL_PATH)

    if _threshold_config is None:
        with open(THRESHOLD_PATH, "r", encoding="utf-8") as file:
            _threshold_config = json.load(file)

    return _model, _threshold_config


def predict_diabetes(
    db: Session,
    user_id: UUID,
    data,
) -> dict:
    model, config = load_diabetes_model()

    input_data = data.model_dump()
    input_df = pd.DataFrame([input_data])

    probabilities = model.predict_proba(input_df)[0]
    probability = float(probabilities[1])

    threshold = float(config["selected_threshold"])
    prediction = int(probability >= threshold)

    result = (
        "Positive screening indicator: prediabetes/diabetes label"
        if prediction == 1
        else "No positive screening indicator detected"
    )

    response = {
        "prediction": prediction,
        "result": result,
        "model_name": config["model_name"],
        "model_version": config["model_version"],
        "probability": round(probability, 4),
        "threshold": threshold,
        "disclaimer": config["disclaimer"],
    }

    try:
        record = PredictionRecord(
            user_id=user_id,
            model_type="diabetes",
            input_data=input_data,
            prediction_result=response,
            model_version=config["model_version"],
        )

        db.add(record)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return response
