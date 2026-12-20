
from pathlib import Path
from collections import Counter
from PIL import Image
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = (
    BASE_DIR / "app" / "ml" / "datasets"
    / "retinopathy"
)

IMAGE_DIR = DATA_DIR / "raw" / "train_images"
SPLIT_DIR = DATA_DIR / "processed"

splits = [
    "train_split.csv",
    "validation_split.csv",
    "test_split.csv",
]

all_ids = []

for filename in splits:
    df = pd.read_csv(SPLIT_DIR / filename)
    all_ids.extend(df["id_code"].astype(str).tolist())

print("Total split image IDs:", len(all_ids))

dimensions = Counter()
modes = Counter()
corrupted = []

for index, image_id in enumerate(all_ids, start=1):
    image_path = IMAGE_DIR / f"{image_id}.png"

    try:
        with Image.open(image_path) as img:
            img.verify()

        with Image.open(image_path) as img:
            dimensions[img.size] += 1
            modes[img.mode] += 1

    except Exception as error:
        corrupted.append((image_id, str(error)))

    if index % 500 == 0:
        print(f"Checked {index}/{len(all_ids)} images")

print("\n========== IMAGE QUALITY REPORT ==========")
print("Image dimensions:", dimensions)
print("Image modes:", modes)
print("Corrupted images:", len(corrupted))

if corrupted:
    print("\nCorrupted image IDs:")
    for item in corrupted[:10]:
        print(item)

print("\nImage inspection complete.")
