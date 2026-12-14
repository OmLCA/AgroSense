import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, FlaskConical } from 'lucide-react';
import { classifySoilPh, MAX_PH, MIN_PH, validatePhInput } from '../utils/phUtils';

export default function SoilAnalysisPage() {
  const navigate = useNavigate();
  const [phInput, setPhInput] = useState('6.5');
  const [error, setError] = useState('');

  const validation = validatePhInput(phInput);
  const activePh = validation.valid ? validation.value : 6.5;
  const classification = classifySoilPh(activePh);

  const handleSliderChange = (e) => {
    setPhInput(e.target.value);
    if (error) setError('');
  };

  const handleNumericChange = (e) => {
    const raw = e.target.value;
    setPhInput(raw);
    if (raw === '') {
      setError('Please enter a soil pH value between 0 and 14.');
      return;
    }
    const check = validatePhInput(raw);
    setError(check.valid ? '' : check.error);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const check = validatePhInput(phInput);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    navigate(`/results?ph=${encodeURIComponent(check.value)}`, {
      state: { ph: check.value },
    });
  };

  const sliderPercent = (activePh / MAX_PH) * 100;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-xl mx-auto">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#E8DFC9] px-3.5 py-1 text-xs font-semibold text-[#234D35]">
          <FlaskConical className="h-3.5 w-3.5 text-[#5B8C51]" />
          Soil pH Input
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#234D35] sm:text-4xl">
          Analyze Your Soil
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#26352B]/80">
          Adjust the slider or type your soil pH reading below (0.0 to 14.0) to classify soil acidity and prepare crop recommendations.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-10 rounded-3xl border border-[#E8DFC9] bg-white/85 p-6 shadow-sm sm:p-10 space-y-8"
      >
        {/* Entered pH Display & Classification */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E8DFC9] bg-[#F6F4E9] p-6 sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#26352B]/65">
              Entered Soil pH
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-[#234D35]">
                {validation.valid ? activePh.toFixed(1) : '--'}
              </span>
              <span className="text-sm font-medium text-[#26352B]/60">/ 14.0</span>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#26352B]/65">
              Soil Classification
            </p>
            <div className="mt-1.5 flex items-center justify-center sm:justify-end gap-2">
              {validation.valid ? (
                <span
                  className={`inline-flex items-center rounded-full border px-4 py-1 text-sm font-semibold ${classification.badgeClass}`}
                >
                  {classification.label} ({classification.rangeHint})
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-4 py-1 text-sm font-semibold text-red-700">
                  Invalid Value
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Slider */}
        <div>
          <div className="flex items-center justify-between text-sm font-semibold text-[#234D35]">
            <label htmlFor="ph-slider">Soil pH Slider (0 – 14)</label>
            <span className="text-xs font-medium text-[#5B8C51]">Step: 0.1</span>
          </div>

          <div className="mt-4">
            <input
              id="ph-slider"
              type="range"
              min={MIN_PH}
              max={MAX_PH}
              step="0.1"
              value={activePh}
              onChange={handleSliderChange}
              className="ph-slider w-full"
              style={{
                background: `linear-gradient(90deg, #5B8C51 0%, #5B8C51 ${sliderPercent}%, #E8DFC9 ${sliderPercent}%, #E8DFC9 100%)`,
              }}
            />
            <div className="mt-2 flex justify-between text-xs font-medium text-[#26352B]/65">
              <span>0 (Acidic)</span>
              <span>7 (Neutral)</span>
              <span>14 (Alkaline)</span>
            </div>
          </div>
        </div>

        {/* Synchronized Numeric Input */}
        <div>
          <label
            htmlFor="ph-number"
            className="block text-sm font-semibold text-[#234D35]"
          >
            Numeric Soil pH Value <span className="text-red-600">*</span>
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              id="ph-number"
              type="number"
              min={MIN_PH}
              max={MAX_PH}
              step="0.1"
              required
              value={phInput}
              onChange={handleNumericChange}
              placeholder="e.g., 6.5"
              aria-invalid={Boolean(error)}
              className={`w-full sm:w-48 rounded-xl border bg-[#F6F4E9] px-4 py-3 text-base font-semibold text-[#234D35] outline-none transition-colors ${
                error
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-[#A8B99A] focus:border-[#234D35]'
              }`}
            />
            <p className="text-xs leading-relaxed text-[#26352B]/75">
              {validation.valid
                ? classification.description
                : 'Enter a numeric pH value from 0.0 to 14.0.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Submit Action */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#E8DFC9]">
          <p className="text-xs text-[#26352B]/65">
            Only soil pH is required for this analysis.
          </p>
          <button
            type="submit"
            disabled={!validation.valid}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#234D35] px-7 py-3.5 text-sm font-semibold text-[#F6F4E9] shadow-sm transition-all duration-200 hover:bg-[#5B8C51] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Get Crop Recommendations</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
