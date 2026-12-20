
from pathlib import Path
from io import BytesIO

import numpy as np
import tensorflow as tf
from PIL import Image


BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = (
    BASE_DIR / "ml" / "models" / "retinopathy_best.keras"
)

CLASS_NAMES = {
    0: "No DR",
    1: "Mild",
    2: "Moderate",
    3: "Severe",
    4: "Proliferative DR",
}

IMG_SIZE = (224, 224)

_model = None


def load_retinopathy_model():
    global _model

    if _model is None:
        _model = tf.keras.models.load_model(
            MODEL_PATH,
            compile=False
        )

    return _model


def predict_retinopathy(image_bytes: bytes) -> dict:
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            image = image.convert("RGB")
            image = image.resize(IMG_SIZE)

            image_array = np.asarray(
                image,
                dtype=np.float32
            )

    except Exception as exc:
        raise ValueError("Invalid retinal image.") from exc

    input_array = np.expand_dims(image_array, axis=0)

    model = load_retinopathy_model()
    predictions = model.predict(input_array, verbose=0)[0]

    predicted_class = int(np.argmax(predictions))

    return {
        "prediction": predicted_class,
        "grade": CLASS_NAMES[predicted_class],
        "probabilities": {
            CLASS_NAMES[i]: round(float(predictions[i]), 4)
            for i in range(5)
        },
        "model_version": "retinopathy-efficientnetb0-v1",
        "disclaimer": (
            "Research prototype only. "
            "Not a medical diagnosis."
        ),
    }
