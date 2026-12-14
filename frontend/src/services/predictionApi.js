/**
 * Client service for the future Python ML backend (Random Forest Classifier).
 *
 * Expected backend endpoint:
 *   POST {VITE_API_BASE_URL}/predict
 *   Request body: { "ph": 6.5 }
 *   Expected JSON response:
 *     {
 *       "predicted_crop": "rice",
 *       "recommendations": [
 *         { "crop": "rice", "score": 68.4 },
 *         { "crop": "maize", "score": 21.1 },
 *         { "crop": "jute", "score": 10.5 }
 *       ]
 *     }
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

/**
 * Normalizes a confidence/score number into a 0-100 percentage.
 * Supports either 0..1 probabilities or 0..100 percentages from Python.
 */
function normalizeScoreToPercent(rawScore) {
  const numeric = Number(rawScore);
  if (Number.isNaN(numeric) || !Number.isFinite(numeric)) {
    return null;
  }
  const percent = numeric <= 1 && numeric >= 0 ? numeric * 100 : numeric;
  return Math.max(0, Math.min(100, Math.round(percent * 10) / 10));
}

export async function fetchCropRecommendations(ph, signal) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ph }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Prediction service returned HTTP ${response.status}`);
  }

  const data = await response.json();

  const rawList = Array.isArray(data.recommendations)
    ? data.recommendations
    : Array.isArray(data.top_crops)
      ? data.top_crops
      : [];

  const recommendations = rawList.slice(0, 3).map((item) => ({
    crop: String(item.crop ?? item.label ?? item.name ?? '').trim(),
    score: normalizeScoreToPercent(
      item.score ?? item.probability ?? item.confidence
    ),
  }));

  const predictedCrop =
    data.predicted_crop ||
    data.prediction ||
    recommendations[0]?.crop ||
    null;

  return {
    predictedCrop,
    recommendations,
  };
}
