
from pathlib import Path
import json
import warnings

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.model_selection import (
    train_test_split,
    RandomizedSearchCV,
    RepeatedStratifiedKFold,
)
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
)
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC

warnings.filterwarnings("ignore")

BASE_DIR = Path(__file__).resolve().parents[3]
DATA_PATH = (
    BASE_DIR / "app" / "ml" / "datasets" / "heart_disease"
    / "processed" / "heart_disease_clean.csv"

)
MODEL_DIR = BASE_DIR / "app" / "ml" / "models"

TARGET = "target"

NUMERIC_FEATURES = ["age", "trestbps", "chol", "thalach", "oldpeak"]
CATEGORICAL_FEATURES = [
    "sex", "cp", "fbs", "restecg", "exang", "slope", "ca", "thal"
]


def build_pipeline(model):
    numeric_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ])

    preprocessor = ColumnTransformer([
        ("numeric", numeric_pipeline, NUMERIC_FEATURES),
        ("categorical", categorical_pipeline, CATEGORICAL_FEATURES),
    ])

    return Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", model),
    ])


def train_model():
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(DATA_PATH)

    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        stratify=y,
        random_state=42,
    )

    print("Training records:", len(X_train))
    print("Testing records:", len(X_test))

    cv = RepeatedStratifiedKFold(
        n_splits=5,
        n_repeats=2,
        random_state=42,
    )

    candidates = {
        "Logistic Regression": (
            LogisticRegression(max_iter=2000, random_state=42),
            {
                "classifier__C": [0.01, 0.1, 1, 10, 50],
                "classifier__class_weight": [None, "balanced"],
            },
        ),
        "Random Forest": (
            RandomForestClassifier(
                random_state=42,
                n_jobs=1,
            ),
            {
                "classifier__n_estimators": [100, 200, 300],
                "classifier__max_depth": [None, 3, 5, 8],
                "classifier__min_samples_split": [2, 5, 10],
                "classifier__min_samples_leaf": [1, 2, 4],
                "classifier__class_weight": [None, "balanced"],
            },
        ),
        "SVM": (
            SVC(probability=True, random_state=42),
            {
                "classifier__C": [0.1, 1, 10, 50],
                "classifier__kernel": ["rbf", "linear"],
                "classifier__gamma": ["scale", "auto"],
                "classifier__class_weight": [None, "balanced"],
            },
        ),
    }

    results = []
    best_score = -1
    best_name = None
    best_model = None

    for name, (estimator, params) in candidates.items():
        print(f"\nTuning: {name}")

        pipeline = build_pipeline(estimator)

        search = RandomizedSearchCV(
            estimator=pipeline,
            param_distributions=params,
            n_iter=6,
            scoring="roc_auc",
            cv=cv,
            random_state=42,
            n_jobs=1,
            refit=True,
            error_score="raise",
        )

        search.fit(X_train, y_train)

        score = search.best_score_

        print("Best CV ROC-AUC:", round(score, 4))
        print("Best parameters:", search.best_params_)

        results.append({
            "model": name,
            "cv_roc_auc": float(score),
            "best_parameters": search.best_params_,
        })

        if score > best_score:
            best_score = score
            best_name = name
            best_model = search.best_estimator_

    predictions = best_model.predict(X_test)
    probabilities = best_model.predict_proba(X_test)[:, 1]

    tn, fp, fn, tp = confusion_matrix(
        y_test, predictions, labels=[0, 1]
    ).ravel()

    metrics = {
        "selected_model": best_name,
        "cv_roc_auc": float(best_score),
        "test_accuracy": float(accuracy_score(y_test, predictions)),
        "test_precision": float(
            precision_score(y_test, predictions, zero_division=0)
        ),
        "test_recall_sensitivity": float(
            recall_score(y_test, predictions, zero_division=0)
        ),
        "test_specificity": float(tn / (tn + fp)) if (tn + fp) else 0.0,
        "test_f1": float(f1_score(y_test, predictions, zero_division=0)),
        "test_roc_auc": float(roc_auc_score(y_test, probabilities)),
        "confusion_matrix": [[int(tn), int(fp)], [int(fn), int(tp)]],
        "test_records": int(len(y_test)),
        "model_comparison": results,
    }

    model_path = MODEL_DIR / "heart_disease_model_candidate.joblib"
    metrics_path = MODEL_DIR / "heart_model_metrics_candidate.json"

    joblib.dump(best_model, model_path)

    with open(metrics_path, "w", encoding="utf-8") as file:
        json.dump(metrics, file, indent=4)

    print("\nSELECTED MODEL:", best_name)
    print("\nFINAL TEST METRICS")
    for key, value in metrics.items():
        if key != "model_comparison":
            print(f"{key}: {value}")

    print("\nCandidate model saved:", model_path)
    print("Candidate metrics saved:", metrics_path)


if __name__ == "__main__":
    train_model()
