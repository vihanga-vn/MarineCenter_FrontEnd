import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'shop', label: 'Shop', to: '/shop' },
  { id: 'brands', label: 'Brands' },
  { id: 'support', label: 'Support' },
  { id: 'about', label: 'About us' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isItemActive = (item) => {
    if (!item.to) return false;
    return location.pathname === item.to;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-ocean-navy shadow-[0_4px_14px_rgba(0,0,0,0.28)] border-b border-ocean-teal/40">
      {/* Row One: Main Header */}
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between py-3 gap-3">
          {/* Marine Service Center Logo directly on deep navy header */}
          <Link to="/" aria-label="Marine Service Center" className="flex items-center shrink-0">
            <img
              src={logo}
              alt="Marine Service Center"
              className="h-9 sm:h-10 md:h-11 w-auto object-contain"
            />
          </Link>

          {/* Right Controls: Language Selector, History, Login, Cart */}
          <div className="flex items-center space-x-3 sm:space-x-5 md:space-x-6">
            {/* Language Selector (Visual UI control, initially English) */}
            <button
              type="button"
              aria-label="Language selector"
              className="inline-flex items-center justify-between space-x-2 px-2.5 sm:px-3.5 py-1.5 rounded-md border border-ocean-teal/60 bg-ocean-blue hover:border-ocean-accent hover:bg-ocean-teal/30 text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
            >
              <span>English</span>
              <svg
                className="w-3.5 h-3.5 text-ocean-offwhite"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* History Icon */}
            <button
              type="button"
              aria-label="History"
              title="History"
              className="p-1.5 rounded-full text-ocean-offwhite hover:text-white hover:bg-ocean-blue transition-colors"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15.5 14" />
              </svg>
            </button>

            {/* Login Icon */}
            <button
              type="button"
              aria-label="Login"
              title="Login"
              className="p-1.5 rounded-full text-ocean-offwhite hover:text-white hover:bg-ocean-blue transition-colors"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            {/* Cart Icon */}
            <button
              type="button"
              aria-label="Cart"
              title="Cart"
              className="p-1.5 rounded-full text-ocean-offwhite hover:text-white hover:bg-ocean-blue transition-colors"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="20" r="1.25" />
                <circle cx="19" cy="20" r="1.25" />
                <path d="M1 2h3.5l2.4 12.2a2 2 0 0 0 2 1.6h9.6a2 2 0 0 0 2-1.6L22 6H6" />
              </svg>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-1.5 rounded-md text-ocean-offwhite hover:text-white hover:bg-ocean-blue transition-colors"
            >
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {mobileMenuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Row Two: Main Navigation + Search Input */}
      <div className="w-full bg-ocean-blue border-t border-ocean-teal/30 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-2.5 gap-3">
          {/* Navigation Links (Desktop & Tablet) */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center space-x-8">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              const linkClass = `text-sm font-medium transition-colors pb-0.5 border-b-2 ${
                active
                  ? 'text-white border-ocean-accent font-semibold'
                  : 'text-ocean-offwhite/85 border-transparent hover:text-white hover:border-ocean-accent/60'
              }`;

              return item.to ? (
                <Link key={item.id} to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.id} href={`#${item.id}`} className={linkClass}>
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Mobile Navigation Links (Collapsible) */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col space-y-2 pb-2 border-b border-ocean-teal/30 md:hidden"
            >
              {NAV_ITEMS.map((item) => {
                const active = isItemActive(item);
                const mobileClass = `px-2 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-ocean-navy text-white font-semibold border-l-2 border-ocean-accent'
                    : 'text-ocean-offwhite hover:bg-ocean-navy/60 hover:text-white'
                }`;

                return item.to ? (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileClass}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileClass}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          )}

          {/* Search Input with Search Icon */}
          <div className="w-full md:w-64 lg:w-72">
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-ocean-offwhite/70 pointer-events-none">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="search"
                placeholder="Search"
                aria-label="Search"
                className="w-full rounded-full border border-ocean-teal/60 bg-ocean-navy/90 focus:bg-ocean-navy pl-9 pr-4 py-1.5 text-sm text-white placeholder-ocean-offwhite/60 focus:outline-none focus:border-ocean-accent focus:ring-1 focus:ring-ocean-accent transition-colors"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
