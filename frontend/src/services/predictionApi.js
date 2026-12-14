/**
 * Client service for the AgroSense Flask ML backend.
 *
 * Backend endpoint:
 *   POST {VITE_API_BASE_URL}/api/predict
 *   Request body: { "ph": 6.5 }
 *   Expected JSON response:
 *     {
 *       "success": true,
 *       "ph": 6.5,
 *       "predicted_crop": "blackgram",
 *       "recommendations": [
 *         { "crop": "blackgram", "score": 56.0 },
 *         { "crop": "rice", "score": 29.0 },
 *         { "crop": "grapes", "score": 10.0 }
 *       ],
 *       "note": "..."
 *     }
 */

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000'
).replace(/\/+$/, '');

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
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ph }),
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      `Unable to reach the Flask API at ${API_BASE_URL}/api/predict. Make sure the backend server is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || data?.success === false) {
    const serverMessage =
      data?.error || `Prediction service returned HTTP ${response.status}.`;
    throw new Error(serverMessage);
  }

  const rawList = Array.isArray(data?.recommendations) ? data.recommendations : [];

  const recommendations = rawList.slice(0, 3).map((item) => ({
    crop: String(item.crop ?? item.label ?? item.name ?? '').trim(),
    score: normalizeScoreToPercent(
      item.score ?? item.probability ?? item.confidence
    ),
  }));

  const predictedCrop =
    data?.predicted_crop || recommendations[0]?.crop || null;

  return {
    ph: data?.ph ?? ph,
    predictedCrop,
    recommendations,
    note:
      data?.note ||
      'Predictions are based only on soil pH using a Random Forest Classifier and are not guarantees of crop suitability or farming success.',
  };
}
