import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Leaf, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/soil-analysis', label: 'Soil Analysis' },
  { to: '/crop-guide', label: 'Crop Guide' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClasses = ({ isActive }) =>
    `px-3.5 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-[#234D35] text-[#F6F4E9] shadow-sm'
        : 'text-[#26352B] hover:bg-[#E8DFC9] hover:text-[#234D35]'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8DFC9] bg-[#F6F4E9]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#234D35] text-[#F6F4E9] shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#5B8C51]">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-xl font-bold tracking-tight text-[#234D35]">
              AgroSense
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#5B8C51]">
              Soil pH Crop Advisor
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClasses} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden items-center justify-center rounded-xl border border-[#E8DFC9] bg-white/70 p-2 text-[#234D35] hover:bg-[#E8DFC9] transition-colors"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#E8DFC9] bg-[#F6F4E9] px-4 py-3 space-y-1.5"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#234D35] text-[#F6F4E9]'
                    : 'text-[#26352B] hover:bg-[#E8DFC9]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
