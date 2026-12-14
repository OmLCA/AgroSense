"""
AgroSense - Soil pH Based Crop Recommendation System
Flask API server exposing health and soil pH crop prediction endpoints.

Note:
    This server reuses the trained Random Forest model and prediction helper
    from predict.py. Returned scores are model-ranked predictions based solely
    on soil pH, not guaranteed suitable crops or cultivation success probabilities.
"""

import json
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd

try:
    from predict import get_top_crop_recommendations, validate_ph
except ImportError:
    from backend.predict import get_top_crop_recommendations, validate_ph


# Paths resolved relative to app.py
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "crop_model.pkl"
CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.json"

app = Flask(__name__)

# Allow requests from the Vite React frontend origin
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})


def load_startup_artifacts():
    """Load the trained Random Forest model and class names once at startup."""
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

    loaded_model = joblib.load(MODEL_PATH)

    if CLASS_NAMES_PATH.exists():
        with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as f:
            loaded_classes = json.load(f)
    else:
        loaded_classes = [str(c) for c in getattr(loaded_model, "classes_", [])]

    return loaded_model, loaded_classes


# Load model once when Flask starts; capture errors so /api/health reports cleanly
model = None
class_names = []
model_load_error = None

try:
    model, class_names = load_startup_artifacts()
except Exception as exc:
    model_load_error = str(exc)


@app.get("/api/health")
def health_check():
    """Report API status and whether the trained ML model loaded successfully."""
    is_loaded = model is not None and model_load_error is None
    status_code = 200 if is_loaded else 503

    payload = {
        "success": is_loaded,
        "status": "healthy" if is_loaded else "model_unavailable",
        "model_loaded": is_loaded,
        "num_classes": len(class_names) if is_loaded else 0,
    }
    if model_load_error:
        payload["error"] = model_load_error

    return jsonify(payload), status_code


@app.post("/api/predict")
def predict_crop():
    """Validate soil pH JSON input and return top 3 model-ranked crop classes."""
    if model is None or model_load_error is not None:
        return jsonify({
            "success": False,
            "error": "Prediction model is not loaded.",
        }), 503

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "error": "Request body must be a valid JSON object containing 'ph'.",
        }), 400

    if "ph" not in data or data["ph"] is None or (
        isinstance(data["ph"], str) and data["ph"].strip() == ""
    ):
        return jsonify({
            "success": False,
            "error": "Missing required field: 'ph'.",
        }), 400

    raw_ph = data["ph"]
    # Reject booleans explicitly because Python treats bool as a subclass of int/float
    if isinstance(raw_ph, bool):
        return jsonify({
            "success": False,
            "error": "Soil pH must be a numeric value between 0 and 14.",
        }), 400

    try:
        validated_ph = validate_ph(raw_ph)
    except ValueError as exc:
        return jsonify({
            "success": False,
            "error": str(exc),
        }), 400

    # Reuse the prediction helper from predict.py (uses predict_proba on pH only)
    prediction = get_top_crop_recommendations(model, validated_ph, top_n=3)

    recommendations = [
        {
            "crop": item["crop"],
            "score": item["score"],
        }
        for item in prediction["recommendations"]
    ]

    return jsonify({
        "success": True,
        "ph": prediction["input_ph"],
        "predicted_crop": prediction["predicted_crop"],
        "recommendations": recommendations,
        "note": (
            "Model-ranked predictions based on soil pH only; scores reflect "
            "model class rankings rather than guaranteed cultivation success."
        ),
    }), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
