
from pathlib import Path
import json

import pandas as pd


# -----------------------------------
# 1. Dataset paths
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parents[1]

RAW_FILE = (
    BASE_DIR
    / "datasets"
    / "heart_disease"
    / "raw"
    / "processed.cleveland.data"
)

OUTPUT_DIR = (
    BASE_DIR
    / "datasets"
    / "heart_disease"
    / "processed"
)

OUTPUT_FILE = OUTPUT_DIR / "heart_disease_clean.csv"
REPORT_FILE = OUTPUT_DIR / "data_quality_report.json"


# -----------------------------------
# 2. Dataset feature names
# -----------------------------------

FEATURES = [
    "age",
    "sex",
    "cp",
    "trestbps",
    "chol",
    "fbs",
    "restecg",
    "thalach",
    "exang",
    "oldpeak",
    "slope",
    "ca",
    "thal",
]

CATEGORICAL_FEATURES = [
    "sex", "cp", "fbs", "restecg",
    "exang", "slope", "ca", "thal"
]

NUMERICAL_FEATURES = [
    "age", "trestbps", "chol",
    "thalach", "oldpeak"
]


# -----------------------------------
# 3. Load and validate dataset
# -----------------------------------

def prepare_dataset():

    if not RAW_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {RAW_FILE}"
        )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(
        RAW_FILE,
        header=None,
        names=FEATURES + ["num"],
        na_values=["?", "-9.0", -9.0],
    )

    print("\n========== RAW DATA ==========")
    print("Dataset shape:", df.shape)

    if df.shape[1] != 14:
        raise ValueError("Expected 14 dataset columns.")

    # Convert all columns to numeric
    df = df.apply(pd.to_numeric, errors="coerce")

    # Check target values
    valid_targets = {0, 1, 2, 3, 4}

    actual_targets = set(df["num"].dropna().unique())

    if not actual_targets.issubset(valid_targets):
        raise ValueError(
            f"Unexpected target values: {actual_targets}"
        )

    if df["num"].isna().any():
        raise ValueError("Target column contains missing values.")

    # -----------------------------------
    # 4. Data quality inspection
    # -----------------------------------

    missing_values = df.isnull().sum().to_dict()
    duplicate_count = int(df.duplicated().sum())

    print("\n========== MISSING VALUES ==========")
    print(df.isnull().sum())

    print("\nDuplicate rows:", duplicate_count)

    print("\nOriginal target distribution:")
    print(df["num"].value_counts().sort_index())

    # -----------------------------------
    # 5. Binary target conversion
    # -----------------------------------

    df["target"] = (df["num"] > 0).astype(int)

    # Keep original target for reference
    df["num_original"] = df["num"].astype(int)

    # -----------------------------------
    # 6. Save prepared dataset
    # -----------------------------------

    final_columns = FEATURES + ["target", "num_original"]

    prepared_df = df[final_columns].copy()

    prepared_df.to_csv(
        OUTPUT_FILE,
        index=False
    )

    # -----------------------------------
    # 7. Generate quality report
    # -----------------------------------

    report = {
        "dataset": "UCI Cleveland Heart Disease",
        "total_records": int(len(prepared_df)),
        "input_features": len(FEATURES),
        "missing_values": {
            key: int(value)
            for key, value in missing_values.items()
        },
        "total_missing_values": int(
            sum(missing_values.values())
        ),
        "duplicate_rows": duplicate_count,
        "original_target_distribution": {
            str(key): int(value)
            for key, value in (
                df["num"].value_counts().sort_index().items()
            )
        },
        "binary_target_distribution": {
            str(key): int(value)
            for key, value in (
                df["target"].value_counts().sort_index().items()
            )
        },
        "categorical_features": CATEGORICAL_FEATURES,
        "numerical_features": NUMERICAL_FEATURES,
        "missing_value_strategy": (
            "Imputation will be fitted on training data only."
        ),
    }

    with open(REPORT_FILE, "w", encoding="utf-8") as file:
        json.dump(report, file, indent=4)

    # -----------------------------------
    # 8. Final summary
    # -----------------------------------

    print("\n========== PREPARATION COMPLETE ==========")
    print("Final dataset shape:", prepared_df.shape)
    print("\nBinary target distribution:")
    print(prepared_df["target"].value_counts().sort_index())

    print("\nSaved dataset:", OUTPUT_FILE)
    print("Saved report:", REPORT_FILE)


if __name__ == "__main__":
    prepare_dataset()
