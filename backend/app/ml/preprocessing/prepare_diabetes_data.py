
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[3]

RAW_PATH = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "raw" / "cdc_diabetes_health_indicators.csv"
)

OUTPUT_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "processed"
)

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(RAW_PATH)

print("Original shape:", df.shape)

# Check target
target = "Diabetes_binary"

if target not in df.columns:
    raise ValueError("Target column not found")

# Check duplicate records
duplicates = df.duplicated().sum()
print("Duplicate rows:", duplicates)

# Remove exact duplicates
df = df.drop_duplicates().copy()

# Validate missing values
print("Missing values:", df.isnull().sum().sum())

if df.isnull().sum().sum() > 0:
    raise ValueError("Missing values detected")

# Validate target
print("\nTarget distribution:")
print(df[target].value_counts().sort_index())

if not set(df[target].unique()).issubset({0, 1}):
    raise ValueError("Unexpected target values")

# Save cleaned dataset
output_path = OUTPUT_DIR / "diabetes_clean.csv"
df.to_csv(output_path, index=False)

print("\nFinal shape:", df.shape)
print("Features:", len(df.columns) - 1)
print("Saved:", output_path)
