import { useMemo, useState } from 'react';
import { Search, Sprout, X } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { CROPS_DATA } from '../data/cropsData';

export default function CropGuidePage() {
  const [query, setQuery] = useState('');

  const filteredCrops = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CROPS_DATA;
    return CROPS_DATA.filter(
      (crop) =>
        crop.name.toLowerCase().includes(q) ||
        crop.category.toLowerCase().includes(q) ||
        crop.description.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Concise Header & Search */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#E8DFC9] px-3.5 py-1 text-xs font-semibold text-[#234D35]">
            <Sprout className="h-3.5 w-3.5 text-[#5B8C51]" />
            22 Crop Profiles
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#234D35] sm:text-4xl">
            Crop Guide
          </h1>
          <p className="mt-2 text-sm text-[#26352B]/80">
            Browse the crops included in the AgroSense dataset along with short descriptions and typical soil pH ranges.
          </p>
        </div>

        {/* Search bar */}
        <div className="w-full md:w-80">
          <label htmlFor="crop-search" className="sr-only">
            Search crops
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#26352B]/50" />
            <input
              id="crop-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search crop, category, or soil..."
              className="w-full rounded-full border border-[#A8B99A] bg-white py-2.5 pl-10 pr-9 text-sm text-[#26352B] outline-none transition-colors focus:border-[#234D35]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#26352B]/60 hover:bg-[#E8DFC9] hover:text-[#234D35]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-6 text-xs font-medium text-[#26352B]/65">
        Showing {filteredCrops.length} of {CROPS_DATA.length} crops
      </p>

      {/* Crop Grid */}
      {filteredCrops.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCrops.map((crop) => (
            <article
              key={crop.id}
              className="group overflow-hidden rounded-3xl border border-[#E8DFC9] bg-white/85 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#A8B99A] hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden bg-[#E8DFC9]/50">
                <SafeImage
                  src={crop.image}
                  alt={crop.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-[#F6F4E9]/95 px-3 py-1 text-xs font-semibold text-[#234D35] shadow-sm">
                  {crop.category}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#234D35]">
                    {crop.name}
                  </h2>
                  <span className="rounded-full bg-[#5B8C51]/15 px-2.5 py-0.5 text-xs font-semibold text-[#234D35]">
                    pH {crop.phRange}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#26352B]/80">
                  {crop.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-[#E8DFC9] bg-white/80 p-10 text-center">
          <p className="font-display text-lg font-bold text-[#234D35]">
            No crops match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-[#26352B]/70">
            Try searching by another crop name or category (such as Cereal, Pulse, Fruit, or Fiber).
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 rounded-full bg-[#234D35] px-5 py-2 text-xs font-semibold text-[#F6F4E9] hover:bg-[#5B8C51] transition-colors"
          >
            Reset Search
          </button>
        </div>
      )}
    </div>
  );
}
