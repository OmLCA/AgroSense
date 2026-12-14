"""
AgroSense - Soil pH Based Crop Recommendation Prediction Helper

Loads the trained Random Forest model (trained ONLY on soil pH) and returns
up to the top 3 model-ranked crop classes using predict_proba().

Disclaimer:
    Returned scores are model-ranked predictions derived solely from soil pH
    in the training dataset. They are NOT guaranteed suitable crops or calibrated
    agricultural success probabilities.
"""

from pathlib import Path
import sys

import joblib
import numpy as np
import pandas as pd


BACKEND_DIR = Path(__file__).resolve().parent
DEFAULT_MODEL_PATH = BACKEND_DIR / "models" / "crop_model.pkl"


def load_crop_model(model_path: Path = DEFAULT_MODEL_PATH):
    """Load the saved Joblib RandomForestClassifier (supports compressed .pkl) from disk."""
    if not Path(model_path).exists():
        raise FileNotFoundError(
            f"Trained model not found at {model_path}. Run train_model.py first."
        )
    return joblib.load(model_path)


def validate_ph(ph_value) -> float:
    """Validate that soil pH is a finite numeric value between 0.0 and 14.0."""
    try:
        ph = float(ph_value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"Soil pH must be a number, received: {ph_value!r}") from exc

    if not np.isfinite(ph) or ph < 0.0 or ph > 14.0:
        raise ValueError(f"Soil pH must be between 0.0 and 14.0, received: {ph}")
    return ph


def get_top_crop_recommendations(model, ph_value: float, top_n: int = 3) -> dict:
    """
    Predict the top `top_n` (default 3, or fewer if fewer classes exist)
    model-ranked crop classes for a single soil pH reading using predict_proba().

    Returns a dictionary containing:
        - input_ph: validated float pH value
        - predicted_crop: highest-scoring model-ranked crop class
        - recommendations: list of up to 3 dicts with 'crop', 'score' (0-100%),
          and 'raw_probability' (0-1)
        - note: clear disclaimer that these are model-ranked predictions
    """
    ph = validate_ph(ph_value)

    # Pass a single-column DataFrame matching the training feature name ['ph']
    features = pd.DataFrame([[ph]], columns=["ph"])

    probabilities = model.predict_proba(features)[0]
    classes = list(model.classes_)

    limit = min(max(1, top_n), len(classes))
    ranked_indices = np.argsort(probabilities)[::-1][:limit]

    recommendations = []
    for idx in ranked_indices:
        prob = float(probabilities[idx])
        recommendations.append(
            {
                "crop": str(classes[idx]),
                "score": round(prob * 100.0, 2),
                "raw_probability": round(prob, 4),
            }
        )

    return {
        "input_ph": ph,
        "predicted_crop": recommendations[0]["crop"] if recommendations else None,
        "recommendations": recommendations,
        "note": (
            "Model-ranked predictions based on soil pH only; not guaranteed suitable "
            "crops or calibrated crop success probabilities."
        ),
    }


def predict_from_ph(ph_value: float, top_n: int = 3, model_path: Path = DEFAULT_MODEL_PATH) -> dict:
    """Convenience wrapper that loads the saved model and predicts for a single pH."""
    model = load_crop_model(model_path)
    return get_top_crop_recommendations(model, ph_value, top_n=top_n)


if __name__ == "__main__":
    # If CLI pH arguments are provided, test those; otherwise test 5.5, 6.5, and 7.5
    test_values = [float(arg) for arg in sys.argv[1:]] if len(sys.argv) > 1 else [5.5, 6.5, 7.5]

    loaded_model = load_crop_model()
    print(f"Loaded model from: {DEFAULT_MODEL_PATH}")
    print(f"Total classes available: {len(loaded_model.classes_)}")
    print("Note: Results below are model-ranked predictions, not guaranteed suitable crops.\n")

    for test_ph in test_values:
        result = get_top_crop_recommendations(loaded_model, test_ph, top_n=3)
        print(f"=== Input pH: {result['input_ph']} ===")
        print(f"Top Model-Ranked Prediction: {result['predicted_crop']}")
        for rank, item in enumerate(result["recommendations"], start=1):
            print(f"  #{rank}: {item['crop']} ({item['score']:.2f}%)")
        print()
