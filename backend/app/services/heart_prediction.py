
from pathlib import Path

import joblib
import pandas as pd

from sqlalchemy.orm import Session

from app.models import PredictionRecord
from app.schemas.heart_prediction import HeartPredictionRequest


BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = (
    BASE_DIR / "app" / "ml" / "models" / "heart_disease_model.joblib"
)

MODEL_VERSION = "heart-logistic-regression-v1"


def predict_heart_disease(
    db: Session,
    user_id,
    data: HeartPredictionRequest,
) -> dict:

    if not MODEL_PATH.exists():
        raise FileNotFoundError("Heart disease model file not found.")

    model = joblib.load(MODEL_PATH)

    input_data = pd.DataFrame(
        [data.model_dump()],
        columns=[
            "age", "sex", "cp", "trestbps", "chol",
            "fbs", "restecg", "thalach", "exang",
            "oldpeak", "slope", "ca", "thal"
        ],
    )

    prediction = int(model.predict(input_data)[0])
    probabilities = model.predict_proba(input_data)[0]
    probability = float(probabilities[1])

    result = (
        "Disease label detected"
        if prediction == 1
        else "No disease label detected"
    )

    response = {
        "prediction": prediction,
        "result": result,
        "model_name": "Logistic Regression",
        "model_version": MODEL_VERSION,
        "probability": round(probability, 4),
        "disclaimer": (
            "Research prototype only. This output is not a medical "
            "diagnosis or an individual clinical risk estimate."
        ),
    }

    record = PredictionRecord(
        user_id=user_id,
        model_type="heart_disease",
        input_data=data.model_dump(),
        prediction_result=response,
        model_version=MODEL_VERSION,
    )

    try:
        db.add(record)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return response
