
from pathlib import Path
from ucimlrepo import fetch_ucirepo

BASE_DIR = Path(__file__).resolve().parents[4]
RAW_DIR = BASE_DIR / "app" / "ml" / "datasets" / "diabetes" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

print("Downloading CDC Diabetes Health Indicators...")

dataset = fetch_ucirepo(id=891)

X = dataset.data.features
y = dataset.data.targets

import pandas as pd

df = pd.concat([X, y], axis=1)

output_path = RAW_DIR / "cdc_diabetes_health_indicators.csv"
df.to_csv(output_path, index=False)

print("\nDOWNLOAD SUCCESSFUL")
print("Dataset shape:", df.shape)
print("Columns:", list(df.columns))
print("\nMissing values:")
print(df.isnull().sum().sum())
print("\nTarget distribution:")
print(df["Diabetes_binary"].value_counts().sort_index())
print("\nSaved at:", output_path)
