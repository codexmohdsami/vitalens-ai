
from pathlib import Path
import pandas as pd

from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "retinopathy"
)

RAW_DIR = DATA_DIR / "raw"
OUTPUT_DIR = DATA_DIR / "processed"

CSV_PATH = RAW_DIR / "train.csv"

df = pd.read_csv(CSV_PATH)

# 70% training, 30% temporary
train_df, temp_df = train_test_split(
    df,
    test_size=0.30,
    stratify=df["diagnosis"],
    random_state=42,
)

# Split temporary data equally into validation and test
val_df, test_df = train_test_split(
    temp_df,
    test_size=0.50,
    stratify=temp_df["diagnosis"],
    random_state=42,
)

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

train_df.to_csv(OUTPUT_DIR / "train_split.csv", index=False)
val_df.to_csv(OUTPUT_DIR / "validation_split.csv", index=False)
test_df.to_csv(OUTPUT_DIR / "test_split.csv", index=False)

print("\n========== DATA SPLIT REPORT ==========")

for name, split in [
    ("TRAIN", train_df),
    ("VALIDATION", val_df),
    ("TEST", test_df),
]:
    print(f"\n{name}")
    print("Total images:", len(split))
    print("Class distribution:")
    print(split["diagnosis"].value_counts().sort_index())

print("\nTotal records:", len(train_df) + len(val_df) + len(test_df))
print("\nDataset splits saved successfully.")
