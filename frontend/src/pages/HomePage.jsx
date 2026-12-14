import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  FlaskConical,
  SlidersHorizontal,
  Sparkles,
  Sprout,
} from 'lucide-react';
import heroFieldImg from '../assets/hero-field.jpg';

const FEATURES = [
  {
    title: 'Soil Analysis',
    description:
      'Enter your measured soil pH on an intuitive 0–14 scale and instantly see whether your sample is acidic, neutral, or alkaline.',
    icon: FlaskConical,
  },
  {
    title: 'ML Prediction',
    description:
      'Built to connect with a Random Forest Classifier that evaluates soil pH patterns and ranks the top suitable crop classes.',
    icon: BrainCircuit,
  },
  {
    title: 'Crop Insights',
    description:
      'Browse concise reference profiles and typical soil pH preferences across 22 agricultural crops in the Crop Guide.',
    icon: Sprout,
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Measure & Enter Soil pH',
    description:
      'Use the interactive slider or numeric field on the Soil Analysis page to enter your soil pH value between 0 and 14.',
    icon: SlidersHorizontal,
  },
  {
    step: '02',
    title: 'Run Model Classification',
    description:
      'Your pH input is validated and prepared for the Random Forest Classifier backend to compute crop suitability probabilities.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Review Top Recommendations',
    description:
      'View the top predicted crop, up to three ranked alternatives with percentage scores, and your position on the visual pH scale.',
    icon: BarChart3,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#234D35] text-[#F6F4E9]">
        <img
          src={heroFieldImg}
          alt="Lush green agricultural crop fields in morning sunlight"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#234D35]/90 via-[#234D35]/75 to-[#234D35]/45"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A8B99A]/40 bg-[#F6F4E9]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#E8DFC9] backdrop-blur-sm">
              Soil pH Crop Recommendation System
            </span>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-[#F6F4E9] sm:text-5xl lg:text-6xl">
              Find the Right Crop for Your Soil
            </h1>

            <p className="text-base leading-relaxed text-[#E8DFC9] sm:text-lg max-w-xl">
              Analyze your soil pH and discover suitable crop options.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/soil-analysis"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#5B8C51] px-7 py-3.5 text-sm font-semibold text-[#F6F4E9] shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4c7943]"
              >
                <span>Analyze Your Soil</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/crop-guide"
                className="inline-flex items-center gap-2 rounded-full border border-[#E8DFC9]/50 bg-[#F6F4E9]/10 px-6 py-3.5 text-sm font-semibold text-[#F6F4E9] backdrop-blur-sm transition-colors hover:bg-[#F6F4E9]/20"
              >
                Explore Crop Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Three Feature Cards */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#5B8C51]">
            Core Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#234D35]">
            Data-Informed Agriculture, Simplified
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="group rounded-3xl border border-[#E8DFC9] bg-white/80 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#A8B99A] hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8DFC9]/70 text-[#234D35] transition-colors duration-300 group-hover:bg-[#234D35] group-hover:text-[#F6F4E9]">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#234D35]">
                {title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#26352B]/80">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Simple How-It-Works Section */}
      <section className="border-t border-[#E8DFC9] bg-[#E8DFC9]/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#5B8C51]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#234D35]">
              From Soil pH Reading to Crop Guidance
            </h2>
            <p className="mt-3 text-sm text-[#26352B]/80">
              Three straightforward steps designed for quick field checks and ML model evaluation.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="relative rounded-3xl border border-[#E8DFC9] bg-[#F6F4E9] p-7 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-[#5B8C51]">
                    {step}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A8B99A]/25 text-[#234D35]">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#234D35]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#26352B]/80">
                  {description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/soil-analysis"
              className="inline-flex items-center gap-2 rounded-full bg-[#234D35] px-7 py-3.5 text-sm font-semibold text-[#F6F4E9] shadow-sm transition-colors hover:bg-[#5B8C51]"
            >
              <span>Start Soil Analysis</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
