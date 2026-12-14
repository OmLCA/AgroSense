import { Link } from 'react-router-dom';
import { Leaf, Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#234D35]/15 bg-[#234D35] text-[#F6F4E9]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand column */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B8C51] text-[#F6F4E9]">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">
                AgroSense
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#A8B99A] max-w-xs">
              Soil pH Based Crop Recommendation System built to help explore how soil acidity and alkalinity guide sustainable crop selection.
            </p>
          </div>

          {/* Navigation column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#E8DFC9]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#A8B99A]">
              <li>
                <Link to="/" className="hover:text-[#F6F4E9] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/soil-analysis" className="hover:text-[#F6F4E9] transition-colors">
                  Soil Analysis
                </Link>
              </li>
              <li>
                <Link to="/crop-guide" className="hover:text-[#F6F4E9] transition-colors">
                  Crop Guide
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F6F4E9] transition-colors">
                  About Project
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic project info */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#E8DFC9]">
              Project Note
            </h3>
            <div className="rounded-2xl border border-[#A8B99A]/20 bg-[#F6F4E9]/5 p-4 text-sm text-[#A8B99A]">
              <div className="flex items-center gap-2 font-medium text-[#F6F4E9]">
                <Sprout className="h-4 w-4 text-[#5B8C51]" />
                <span>College ML Mini-Project</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed">
                Designed around a Random Forest Classifier workflow on soil pH data. Connect the Python prediction API to view live model recommendations.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#A8B99A]/20 pt-6 text-xs text-[#A8B99A] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} AgroSense. Soil pH Based Crop Recommendation System.</p>
          <p>Built with React, Vite &amp; Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
