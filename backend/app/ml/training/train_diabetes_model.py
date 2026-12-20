
from pathlib import Path
import json
import warnings

import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    classification_report,
)

warnings.filterwarnings("ignore")

from xgboost import XGBClassifier

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "processed"
)

MODEL_DIR = BASE_DIR / "app" / "ml" / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

TARGET = "Diabetes_binary"

train_df = pd.read_csv(DATA_DIR / "diabetes_train.csv")
test_df = pd.read_csv(DATA_DIR / "diabetes_test.csv")

X_train = train_df.drop(columns=[TARGET])
y_train = train_df[TARGET]

X_test = test_df.drop(columns=[TARGET])
y_test = test_df[TARGET]

# Categorical/ordinal encoded fields
categorical_features = [
    "HighBP", "HighChol", "CholCheck", "Smoker",
    "Stroke", "HeartDiseaseorAttack", "PhysActivity",
    "Fruits", "Veggies", "HvyAlcoholConsump",
    "AnyHealthcare", "NoDocbcCost", "GenHlth",
    "DiffWalk", "Sex", "Age", "Education", "Income"
]

numeric_features = [
    "BMI", "MentHlth", "PhysHlth"
]

numeric_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore")),
])

preprocessor = ColumnTransformer([
    ("numeric", numeric_pipeline, numeric_features),
    ("categorical", categorical_pipeline, categorical_features),
])

negative_count = int((y_train == 0).sum())
positive_count = int((y_train == 1).sum())
scale_weight = negative_count / positive_count

models = {
    "Logistic Regression": LogisticRegression(
        max_iter=1500,
        class_weight="balanced",
        random_state=42,
    ),
    "Random Forest": RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=42,
        n_jobs=1,
    ),
    "XGBoost": XGBClassifier(
        n_estimators=250,
        max_depth=5,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=scale_weight,
        eval_metric="logloss",
        random_state=42,
        n_jobs=1,
    ),
}

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42,
)

scoring = {
    "roc_auc": "roc_auc",
    "pr_auc": "average_precision",
    "recall": "recall",
    "precision": "precision",
    "f1": "f1",
}

results = []
best_score = -1
best_name = None
best_pipeline = None

print("Training records:", len(X_train))
print("Testing records:", len(X_test))
print("Positive class weight:", round(scale_weight, 3))

for name, classifier in models.items():
    print(f"\nEvaluating: {name}")

    pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", classifier),
    ])

    scores = cross_validate(
        pipeline,
        X_train,
        y_train,
        cv=cv,
        scoring=scoring,
        n_jobs=1,
    )

    mean_auc = scores["test_roc_auc"].mean()
    mean_pr = scores["test_pr_auc"].mean()
    mean_recall = scores["test_recall"].mean()
    mean_f1 = scores["test_f1"].mean()

    print("CV ROC-AUC:", round(mean_auc, 4))
    print("CV PR-AUC:", round(mean_pr, 4))
    print("CV Recall:", round(mean_recall, 4))
    print("CV F1:", round(mean_f1, 4))

    results.append({
        "model": name,
        "cv_roc_auc": float(mean_auc),
        "cv_pr_auc": float(mean_pr),
        "cv_recall": float(mean_recall),
        "cv_f1": float(mean_f1),
    })

    if mean_auc > best_score:
        best_score = mean_auc
        best_name = name
        best_pipeline = pipeline

print("\nSelected model:", best_name)

# Fit selected model on complete training data
best_pipeline.fit(X_train, y_train)

# Final test evaluation
predictions = best_pipeline.predict(X_test)
probabilities = best_pipeline.predict_proba(X_test)[:, 1]

tn, fp, fn, tp = confusion_matrix(
    y_test, predictions, labels=[0, 1]
).ravel()

metrics = {
    "selected_model": best_name,
    "cv_results": results,
    "test_accuracy": float(accuracy_score(y_test, predictions)),
    "test_precision": float(precision_score(y_test, predictions)),
    "test_recall": float(recall_score(y_test, predictions)),
    "test_f1": float(f1_score(y_test, predictions)),
    "test_roc_auc": float(roc_auc_score(y_test, probabilities)),
    "test_pr_auc": float(average_precision_score(y_test, probabilities)),
    "test_specificity": float(tn / (tn + fp)),
    "confusion_matrix": [[int(tn), int(fp)], [int(fn), int(tp)]],
    "test_records": len(X_test),
}

model_path = MODEL_DIR / "diabetes_model.joblib"
metrics_path = MODEL_DIR / "diabetes_model_metrics.json"

joblib.dump(best_pipeline, model_path)

with open(metrics_path, "w", encoding="utf-8") as file:
    json.dump(metrics, file, indent=4)

print("\nFINAL TEST METRICS")
print(json.dumps(metrics, indent=4))

print("\nCLASSIFICATION REPORT")
print(classification_report(y_test, predictions))

print("\nModel saved:", model_path)
print("Metrics saved:", metrics_path)

