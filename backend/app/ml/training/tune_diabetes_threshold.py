
from pathlib import Path
import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "processed"
)

MODEL_PATH = (
    BASE_DIR / "app" / "ml" / "models"
    / "diabetes_model.joblib"
)

train_df = pd.read_csv(DATA_DIR / "diabetes_train.csv")

X_train = train_df.drop(columns=["Diabetes_binary"])
y_train = train_df["Diabetes_binary"]

model = joblib.load(MODEL_PATH)

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42,
)

print("Generating out-of-fold probabilities...")

oof_probabilities = cross_val_predict(
    model,
    X_train,
    y_train,
    cv=cv,
    method="predict_proba",
    n_jobs=1,
)[:, 1]

results = []

for threshold in np.arange(0.20, 0.71, 0.05):
    predictions = (oof_probabilities >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_train, predictions, labels=[0, 1]
    ).ravel()

    precision = precision_score(
        y_train, predictions, zero_division=0
    )
    recall = recall_score(y_train, predictions)
    f1 = f1_score(y_train, predictions)

    specificity = tn / (tn + fp)

    results.append({
        "threshold": round(float(threshold), 2),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "specificity": round(float(specificity), 4),
        "f1": round(float(f1), 4),
        "false_positives": int(fp),
    })

print("\nTHRESHOLD COMPARISON (TRAINING OOF)")
print(pd.DataFrame(results).to_string(index=False))
