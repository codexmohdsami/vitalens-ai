
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "retinopathy" / "raw"
)

CSV_PATH = DATA_DIR / "train.csv"
IMAGE_DIR = DATA_DIR / "train_images"

df = pd.read_csv(CSV_PATH)

print("\n========== DATASET REPORT ==========")

print("Total CSV records:", len(df))
print("CSV columns:", list(df.columns))

print("\nClass distribution:")
print(df["diagnosis"].value_counts().sort_index())

print("\nClass percentages:")
print(
    (df["diagnosis"].value_counts(normalize=True)
     .sort_index() * 100).round(2)
)

print("\nMissing values:")
print(df.isnull().sum())

print("\nDuplicate image IDs:", df["id_code"].duplicated().sum())

image_files = {
    path.stem for path in IMAGE_DIR.glob("*.png")
}

csv_ids = set(df["id_code"].astype(str))

missing_images = csv_ids - image_files
unlabelled_images = image_files - csv_ids

print("\nImages found:", len(image_files))
print("Missing images:", len(missing_images))
print("Unlabelled images:", len(unlabelled_images))

print("\n========== INSPECTION COMPLETE ==========")
