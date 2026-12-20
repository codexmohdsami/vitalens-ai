
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[3]

PATH = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "processed" / "diabetes_clean.csv"
)

df = pd.read_csv(PATH)

print("DATASET SHAPE:", df.shape)

print("\nDATA TYPES:")
print(df.dtypes.to_string())

print("\nFEATURE SUMMARY:")
print(df.describe().T.to_string())

print("\nTARGET COUNTS:")
print(df["Diabetes_binary"].value_counts())

print("\nTARGET PERCENTAGE:")
print(
    (df["Diabetes_binary"].value_counts(normalize=True) * 100)
    .round(2)
)

print("\nUNIQUE VALUES PER FEATURE:")
for column in df.columns:
    print(column, ":", df[column].nunique())

print("\nDUPLICATES AFTER CLEANING:", df.duplicated().sum())
