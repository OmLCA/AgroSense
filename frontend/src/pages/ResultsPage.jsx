import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  FlaskConical,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sprout,
} from 'lucide-react';
import PhScale from '../components/PhScale';
import { fetchCropRecommendations } from '../services/predictionApi';
import { classifySoilPh, validatePhInput } from '../utils/phUtils';

const EMPTY_SLOTS = [1, 2, 3];

export default function ResultsPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const rawPh = location.state?.ph ?? searchParams.get('ph');
  const hasRawPh =
    rawPh !== null &&
    rawPh !== undefined &&
    String(rawPh).trim() !== '';
  const validation = validatePhInput(rawPh);
  const ph = validation.valid ? validation.value : null;

  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [prediction, setPrediction] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const loadRecommendations = useCallback(async (targetPh, externalSignal) => {
    setStatus('loading');
    setPrediction(null);
    setErrorMessage('');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort('timeout'), 8000);

    const onExternalAbort = () => controller.abort('unmount');
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timeoutId);
        return;
      }
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const result = await fetchCropRecommendations(targetPh, controller.signal);
      if (!externalSignal?.aborted) {
        setPrediction(result);
        setStatus('success');
      }
    } catch (err) {
      if (externalSignal?.aborted) return;
      const message =
        err?.name === 'AbortError'
          ? 'The request to the Flask API timed out. Please verify the backend is running and try again.'
          : err?.message || 'Failed to fetch crop recommendations from the Flask API.';
      setErrorMessage(message);
      setStatus('error');
    } finally {
      clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }, []);

  useEffect(() => {
    if (ph === null) return undefined;

    const controller = new AbortController();
    loadRecommendations(ph, controller.signal);

    return () => {
      controller.abort();
    };
  }, [ph, loadRecommendations]);

  // Empty or invalid pH state when visiting /results directly
  if (ph === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E8DFC9] bg-white/85 p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8DFC9] text-[#234D35]">
            {hasRawPh ? (
              <AlertCircle className="h-7 w-7 text-red-600" />
            ) : (
              <FlaskConical className="h-7 w-7" />
            )}
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#234D35]">
            {hasRawPh ? 'Invalid Soil pH Value' : 'No Soil pH Sample Provided'}
          </h1>
          <p className="mt-2 text-sm text-[#26352B]/75 max-w-md mx-auto">
            {hasRawPh
              ? validation.error
              : 'Enter a valid soil pH value between 0 and 14 on the Soil Analysis page to get crop recommendations from the ML model.'}
          </p>
          <Link
            to="/soil-analysis"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#234D35] px-6 py-3 text-sm font-semibold text-[#F6F4E9] transition-colors hover:bg-[#5B8C51]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{hasRawPh ? 'Enter Valid Soil pH' : 'Go to Soil Analysis'}</span>
          </Link>
        </div>
      </div>
    );
  }

  const displayedPh = prediction?.ph ?? ph;
  const classification = classifySoilPh(displayedPh);
  const isLoading = status === 'loading' || status === 'idle';
  const hasRecommendations =
    status === 'success' && prediction?.recommendations?.length > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#5B8C51]">
            Analysis Results
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#234D35]">
            Soil pH &amp; Crop Recommendations
          </h1>
        </div>

        <Link
          to="/soil-analysis"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#234D35] bg-white px-5 py-2.5 text-sm font-semibold text-[#234D35] transition-colors hover:bg-[#234D35] hover:text-[#F6F4E9]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Analyze Again</span>
        </Link>
      </div>

      {/* Top Row: Entered pH + Predicted Crop (Prominent) */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Entered pH card */}
        <div className="lg:col-span-2 rounded-3xl border border-[#E8DFC9] bg-white/85 p-7 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#26352B]/65">
              Entered Soil pH
            </p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-5xl font-bold text-[#234D35]">
                {Number(displayedPh).toFixed(1)}
              </span>
              <span className="text-sm font-medium text-[#26352B]/60">/ 14.0</span>
            </div>
            <div className="mt-4">
              <span
                className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${classification.badgeClass}`}
              >
                {classification.label} ({classification.rangeHint})
              </span>
            </div>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-[#26352B]/75">
            {classification.description}
          </p>
        </div>

        {/* Prominent Predicted Crop Card */}
        <div className="lg:col-span-3 rounded-3xl border border-[#E8DFC9] bg-[#234D35] p-7 text-[#F6F4E9] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A8B99A]">
              <Award className="h-4 w-4 text-[#5B8C51]" />
              Primary Predicted Crop
            </span>

            {status === 'error' && (
              <button
                type="button"
                onClick={() => loadRecommendations(ph)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A8B99A]/40 bg-[#F6F4E9]/10 px-3 py-1 text-xs font-medium text-[#E8DFC9] transition-colors hover:bg-[#F6F4E9]/20"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="my-8 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5B8C51]/25">
                <Loader2 className="h-7 w-7 animate-spin text-[#A8B99A]" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#F6F4E9]">
                  Analyzing Soil pH...
                </p>
                <p className="mt-1 text-sm text-[#A8B99A]">
                  Requesting Random Forest crop prediction for pH {ph.toFixed(1)}.
                </p>
              </div>
            </div>
          ) : status === 'success' && prediction?.predictedCrop ? (
            <div className="my-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5B8C51] text-[#F6F4E9]">
                  <Sprout className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-display text-3xl font-bold capitalize text-[#F6F4E9]">
                    {prediction.predictedCrop}
                  </p>
                  <p className="mt-1 text-sm text-[#A8B99A]">
                    Top model-ranked crop class for pH {Number(displayedPh).toFixed(1)}
                  </p>
                </div>
              </div>
              {prediction.recommendations?.[0]?.score !== null &&
                prediction.recommendations?.[0]?.score !== undefined && (
                  <div className="rounded-2xl bg-[#F6F4E9]/10 px-5 py-3 text-center">
                    <p className="text-[11px] uppercase tracking-wider text-[#A8B99A]">
                      Model Score
                    </p>
                    <p className="font-display text-2xl font-bold text-[#F6F4E9]">
                      {prediction.recommendations[0].score}%
                    </p>
                  </div>
                )}
            </div>
          ) : (
            <div className="my-6 rounded-2xl border border-dashed border-red-300/45 bg-red-950/30 p-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-200">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[#F6F4E9]">
                    Could Not Load Prediction
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#E8DFC9]">
                    {errorMessage}
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-[#A8B99A]">
            {status === 'success'
              ? 'Live Random Forest prediction from the Flask backend.'
              : 'No mock or hardcoded predictions are displayed.'}
          </p>
        </div>
      </div>

      {/* Soil-pH-only & Non-guarantee Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#A8B99A]/60 bg-[#E8DFC9]/55 px-5 py-4 text-xs leading-relaxed text-[#26352B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#234D35]" />
        <p>
          <strong className="text-[#234D35]">Important Note:</strong>{' '}
          {prediction?.note ||
            'Predictions are based only on soil pH using the trained Random Forest Classifier. Model scores represent class rankings from the dataset and are not guarantees of crop suitability or cultivation success.'}
        </p>
      </div>

      {/* Visual pH Scale */}
      <section className="rounded-3xl border border-[#E8DFC9] bg-white/85 p-7 shadow-sm">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-bold text-[#234D35]">
            Visual Soil pH Scale
          </h2>
          <span className="text-xs font-medium text-[#26352B]/65">
            Position of your sample on the 0–14 spectrum
          </span>
        </div>
        <PhScale ph={displayedPh} />
      </section>

      {/* Up to Three Recommended Crop Classes with Model Percentage Scores */}
      <section className="rounded-3xl border border-[#E8DFC9] bg-white/85 p-7 shadow-sm">
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#234D35]">
              Top 3 Recommended Crop Classes
            </h2>
            <p className="text-xs text-[#26352B]/70 mt-1">
              Model-ranked crop scores returned by the Random Forest classifier for soil pH alone.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-[#F6F4E9] px-3 py-1 text-xs font-medium text-[#234D35] border border-[#E8DFC9]">
            {isLoading
              ? 'Loading scores...'
              : hasRecommendations
                ? `${prediction.recommendations.length} classes returned`
                : 'Unavailable'}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {isLoading
            ? EMPTY_SLOTS.map((slot) => (
                <div
                  key={slot}
                  className="animate-pulse rounded-2xl border border-[#E8DFC9] bg-[#F6F4E9]/70 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-16 rounded-full bg-[#E8DFC9]" />
                    <div className="h-5 w-12 rounded-md bg-[#E8DFC9]" />
                  </div>
                  <div className="h-6 w-28 rounded-md bg-[#E8DFC9]" />
                  <div className="h-2.5 w-full rounded-full bg-[#E8DFC9]" />
                </div>
              ))
            : hasRecommendations
              ? prediction.recommendations.slice(0, 3).map((item, idx) => (
                  <div
                    key={`${item.crop}-${idx}`}
                    className="rounded-2xl border border-[#E8DFC9] bg-[#F6F4E9] p-5 transition-shadow hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#234D35] px-2.5 py-0.5 text-xs font-semibold text-[#F6F4E9]">
                        Rank #{idx + 1}
                      </span>
                      <span className="font-display text-lg font-bold text-[#5B8C51]">
                        {item.score !== null ? `${item.score}%` : '--%'}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold capitalize text-[#234D35]">
                      {item.crop || 'Unnamed Crop'}
                    </h3>
                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E8DFC9]">
                      <div
                        className="h-full rounded-full bg-[#5B8C51] transition-all duration-500"
                        style={{ width: `${item.score ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))
              : EMPTY_SLOTS.map((slot) => (
                  <div
                    key={slot}
                    className="rounded-2xl border border-dashed border-[#A8B99A] bg-[#F6F4E9]/60 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#E8DFC9] px-2.5 py-0.5 text-xs font-semibold text-[#234D35]">
                        Rank #{slot}
                      </span>
                      <span className="font-display text-lg font-bold text-[#26352B]/45">
                        --%
                      </span>
                    </div>
                    <p className="mt-4 font-display text-lg font-semibold text-[#26352B]/55">
                      Unavailable
                    </p>
                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E8DFC9]">
                      <div className="h-full w-0 rounded-full bg-[#5B8C51]" />
                    </div>
                    <p className="mt-2.5 text-[11px] text-[#26352B]/55">
                      Start the Flask backend and click Retry
                    </p>
                  </div>
                ))}
        </div>
      </section>
    </div>
  );
}
