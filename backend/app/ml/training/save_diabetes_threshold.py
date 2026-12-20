
from pathlib import Path
import json

BASE_DIR = Path(__file__).resolve().parents[3]

OUTPUT_PATH = (
    BASE_DIR / "app" / "ml" / "models"
    / "diabetes_threshold.json"
)

final_config = {
    "model_name": "XGBoost",
    "model_version": "diabetes-xgboost-v1",
    "selected_threshold": 0.60,
    "selection_method": "Highest F1 on training out-of-fold evaluation",
    "training_oof_metrics": {
        "precision": 0.3661,
        "recall": 0.6586,
        "specificity": 0.7941,
        "f1": 0.4706
    },
    "test_metrics": {
        "accuracy": 0.7727,
        "precision": 0.3664,
        "recall": 0.6666,
        "specificity": 0.7919,
        "f1": 0.4729,
        "roc_auc": 0.8187,
        "true_negative": 30785,
        "false_positive": 8091,
        "false_negative": 2340,
        "true_positive": 4679
    },
    "target_definition": (
        "CDC Diabetes_binary: 1 combines prediabetes and diabetes; "
        "0 indicates no diabetes label."
    ),
    "disclaimer": (
        "Research screening prototype only. Not a medical diagnosis "
        "or an individual clinical risk estimate."
    )
}

OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

with open(OUTPUT_PATH, "w", encoding="utf-8") as file:
    json.dump(final_config, file, indent=4)

print("Final diabetes threshold configuration saved.")
print(f"Threshold: {final_config['selected_threshold']}")
print(f"File: {OUTPUT_PATH}")

