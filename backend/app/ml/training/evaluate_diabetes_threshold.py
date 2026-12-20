
from pathlib import Path
import json

import joblib
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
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

test_df = pd.read_csv(DATA_DIR / "diabetes_test.csv")

X_test = test_df.drop(columns=["Diabetes_binary"])
y_test = test_df["Diabetes_binary"]

model = joblib.load(MODEL_PATH)

probabilities = model.predict_proba(X_test)[:, 1]

print("\nHELD-OUT TEST SET THRESHOLD EVALUATION")

for threshold in [0.50, 0.55, 0.60, 0.65]:
    predictions = (probabilities >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_test, predictions, labels=[0, 1]
    ).ravel()

    specificity = tn / (tn + fp)

    print(f"\nThreshold: {threshold:.2f}")
    print(f"Accuracy:    {accuracy_score(y_test, predictions):.4f}")
    print(f"Precision:   {precision_score(y_test, predictions, zero_division=0):.4f}")
    print(f"Recall:      {recall_score(y_test, predictions):.4f}")
    print(f"Specificity: {specificity:.4f}")
    print(f"F1 Score:    {f1_score(y_test, predictions):.4f}")
    print(f"ROC-AUC:     {roc_auc_score(y_test, probabilities):.4f}")
    print(f"TN: {tn} | FP: {fp} | FN: {fn} | TP: {tp}")
