import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Database,
  FlaskConical,
  GitBranch,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      {/* Project Overview */}
      <section className="rounded-3xl border border-[#E8DFC9] bg-white/85 p-8 shadow-sm sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#E8DFC9] px-3.5 py-1 text-xs font-semibold text-[#234D35]">
          <BookOpen className="h-3.5 w-3.5 text-[#5B8C51]" />
          About AgroSense
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-[#234D35] sm:text-4xl">
          Soil pH Based Crop Recommendation System
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#26352B]/85">
          AgroSense is a college machine learning mini-project designed to help students, farmers, and agricultural learners explore how soil pH influences crop suitability. By taking a single, easy-to-measure input—soil pH—the frontend connects cleanly to a Python Random Forest Classifier backend to surface the top matching crops and their model confidence percentages.
        </p>
      </section>

      {/* Soil pH + Random Forest Explanations */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#E8DFC9] bg-white/85 p-7 shadow-sm space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8DFC9] text-[#234D35]">
            <FlaskConical className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#234D35]">
            What Is Soil pH?
          </h2>
          <p className="text-sm leading-relaxed text-[#26352B]/80">
            Soil pH measures how acidic or alkaline a soil sample is on a scale from 0 to 14. Values below 6.5 are classified as <strong>acidic</strong>, values between 6.5 and 7.5 are <strong>neutral</strong>, and values above 7.5 are <strong>alkaline</strong>.
          </p>
          <p className="text-sm leading-relaxed text-[#26352B]/80">
            Because soil pH directly controls how easily plant roots absorb essential nutrients like nitrogen, phosphorus, potassium, and iron, different crops thrive in different pH ranges.
          </p>
        </section>

        <section className="rounded-3xl border border-[#E8DFC9] bg-white/85 p-7 shadow-sm space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8DFC9] text-[#234D35]">
            <GitBranch className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#234D35]">
            Random Forest Classifier
          </h2>
          <p className="text-sm leading-relaxed text-[#26352B]/80">
            A <strong>Random Forest Classifier</strong> is an ensemble machine learning algorithm that builds many individual decision trees on random subsets of the training data and combines their outputs.
          </p>
          <p className="text-sm leading-relaxed text-[#26352B]/80">
            Instead of relying on a single rule, each tree casts a vote for a crop class. Aggregating those votes reduces overfitting and naturally produces class probability scores (shown as percentages on the Results page).
          </p>
        </section>
      </div>

      {/* Dataset & Model Evaluation */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#E8DFC9] bg-[#F6F4E9] p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#234D35] text-[#F6F4E9]">
              <Database className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#234D35]">
              Dataset
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#26352B]/80">
            The project dataset (<code className="rounded bg-[#E8DFC9] px-1.5 py-0.5 text-xs text-[#234D35]">crop_data.csv</code>) contains <strong>2,200 labeled records</strong> evenly distributed across <strong>22 crop classes</strong> (100 samples per crop).
          </p>
          <ul className="space-y-2 text-sm text-[#26352B]/80 list-disc pl-5">
            <li>Observed soil pH range in dataset: 3.50 to 9.94</li>
            <li>Target labels: 22 crops including cereals, pulses, fruits, and fiber crops</li>
            <li>Additional dataset columns: N, P, K, temperature, humidity, and rainfall</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-[#E8DFC9] bg-[#F6F4E9] p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5B8C51] text-[#F6F4E9]">
              <BarChart2 className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#234D35]">
              Model Evaluation
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#26352B]/80">
            Once the Python Random Forest model is trained using a train/test split on the soil pH feature, its performance will be measured using standard classification metrics:
          </p>
          <div className="rounded-2xl border border-dashed border-[#A8B99A] bg-white/75 p-4 text-xs leading-relaxed text-[#26352B]/75">
            <p className="font-semibold text-[#234D35]">
              Evaluation Metrics (Pending Backend Training)
            </p>
            <p className="mt-1">
              Accuracy, macro/weighted Precision, Recall, F1-score, and the Confusion Matrix will be recorded here after running the Python training and evaluation script.
            </p>
          </div>
        </section>
      </div>

      {/* Bottom CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#234D35] px-8 py-7 text-[#F6F4E9]">
        <div>
          <h2 className="font-display text-xl font-bold">
            Ready to test a soil pH value?
          </h2>
          <p className="mt-1 text-sm text-[#A8B99A]">
            Try the interactive Soil Analysis tool or browse all 22 crops in the guide.
          </p>
        </div>
        <Link
          to="/soil-analysis"
          className="inline-flex items-center gap-2 rounded-full bg-[#5B8C51] px-6 py-3 text-sm font-semibold text-[#F6F4E9] transition-colors hover:bg-[#4c7943]"
        >
          <span>Analyze Your Soil</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
