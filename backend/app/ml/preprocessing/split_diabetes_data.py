
from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_PATH = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "processed" / "diabetes_clean.csv"
)

OUTPUT_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "diabetes" / "processed"
)

TARGET = "Diabetes_binary"

df = pd.read_csv(DATA_PATH)

X = df.drop(columns=[TARGET])
y = df[TARGET]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y,
)

train_df = X_train.copy()
train_df[TARGET] = y_train

test_df = X_test.copy()
test_df[TARGET] = y_test

train_path = OUTPUT_DIR / "diabetes_train.csv"
test_path = OUTPUT_DIR / "diabetes_test.csv"

train_df.to_csv(train_path, index=False)
test_df.to_csv(test_path, index=False)

print("TRAINING RECORDS:", len(train_df))
print("TESTING RECORDS:", len(test_df))

print("\nTRAIN TARGET DISTRIBUTION:")
print(train_df[TARGET].value_counts(normalize=True).round(4))

print("\nTEST TARGET DISTRIBUTION:")
print(test_df[TARGET].value_counts(normalize=True).round(4))

print("\nFEATURE COUNT:", len(X.columns))
print("\nSaved training data:", train_path)
print("Saved testing data:", test_path)
