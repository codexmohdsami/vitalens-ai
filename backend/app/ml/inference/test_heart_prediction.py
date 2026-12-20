
from pathlib import Path
import joblib
import pandas as pd


BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_FILE = BASE_DIR / "models" / "heart_disease_model.joblib"

FEATURES = [
    "age", "sex", "cp", "trestbps", "chol",
    "fbs", "restecg", "thalach", "exang",
    "oldpeak", "slope", "ca", "thal"
]


def predict_heart_disease(patient_data):

    if not MODEL_FILE.exists():
        raise FileNotFoundError("Trained model not found.")

    model = joblib.load(MODEL_FILE)

    input_df = pd.DataFrame(
        [patient_data],
        columns=FEATURES
    )

    prediction = int(model.predict(input_df)[0])
    probability = model.predict_proba(input_df)[0][1]

    return {
        "prediction": prediction,
        "class": (
            "Disease-present label"
            if prediction == 1
            else "No disease label"
        ),
        "model_probability": round(float(probability), 4)
    }


if __name__ == "__main__":

    sample_patient = {
        "age": 55,
        "sex": 1,
        "cp": 2,
        "trestbps": 130,
        "chol": 240,
        "fbs": 0,
        "restecg": 1,
        "thalach": 150,
        "exang": 0,
        "oldpeak": 1.0,
        "slope": 2,
        "ca": 0,
        "thal": 3
    }

    result = predict_heart_disease(sample_patient)

    print("\n========== HEART PREDICTION ==========")
    print("Prediction:", result["class"])
    print("Class:", result["prediction"])
    print("Model probability:", result["model_probability"])
