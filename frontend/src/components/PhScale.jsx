import { classifySoilPh } from '../utils/phUtils';

const SCALE_TICKS = [0, 2, 4, 6, 7, 8, 10, 12, 14];

export default function PhScale({ ph }) {
  const clampedPh = Math.max(0, Math.min(14, Number(ph) || 0));
  const positionPercent = (clampedPh / 14) * 100;
  const classification = classifySoilPh(clampedPh);

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#26352B]/75">
        <span>0 &middot; Strongly Acidic</span>
        <span>7 &middot; Neutral</span>
        <span>14 &middot; Strongly Alkaline</span>
      </div>

      {/* Spectrum bar with active marker */}
      <div className="relative pt-8 pb-2">
        {/* Marker pin */}
        <div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
          style={{ left: `${positionPercent}%` }}
        >
          <span className="rounded-full bg-[#234D35] px-2.5 py-0.5 text-xs font-bold text-[#F6F4E9] shadow-sm whitespace-nowrap">
            pH {clampedPh.toFixed(1)}
          </span>
          <span className="h-2.5 w-0.5 bg-[#234D35]" />
        </div>

        <div
          className="h-4 w-full rounded-full shadow-inner ring-1 ring-[#26352B]/10"
          style={{
            background:
              'linear-gradient(90deg, #C2592B 0%, #D98A3A 28%, #9BB85C 46%, #5B8C51 50%, #4E8A78 58%, #2E6F7E 78%, #234D6B 100%)',
          }}
        />
      </div>

      {/* Numeric tick labels */}
      <div className="relative mt-1.5 flex justify-between text-[11px] font-medium text-[#26352B]/65">
        {SCALE_TICKS.map((tick) => (
          <span key={tick} className="w-4 text-center">
            {tick}
          </span>
        ))}
      </div>

      {/* Classification summary strip */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#F6F4E9] px-3.5 py-2.5 text-xs border border-[#E8DFC9]">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${classification.badgeClass}`}
        >
          {classification.label}
        </span>
        <span className="text-[#26352B]/80">{classification.rangeHint}</span>
      </div>
    </div>
  );
}
