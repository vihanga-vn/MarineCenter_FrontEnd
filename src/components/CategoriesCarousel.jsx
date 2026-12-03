import { useState, useEffect, useRef, useCallback } from 'react';
import categoryService from '../services/categoryService';

function FallbackCategoryIcon() {
  return (
    <svg
      className="w-9 h-9 sm:w-11 sm:h-11 text-ocean-offwhite group-hover:text-white transition-colors"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="2.2" />
      <line x1="12" y1="7.2" x2="12" y2="20" />
      <path d="M5 13a7 7 0 0 0 14 0" />
      <line x1="9" y1="10" x2="15" y2="10" />
    </svg>
  );
}

export default function CategoriesCarousel() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const scrollContainerRef = useRef(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await categoryService.getAll({ isActive: true });
      const items = Array.isArray(response?.data) ? response.data : [];
      setCategories(items.filter((cat) => cat.isActive !== false));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load categories. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const updateScrollButtons = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const tolerance = 2;
    setCanScrollLeft(el.scrollLeft > tolerance);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - tolerance);
    setIsOverflowing(el.scrollWidth > el.clientWidth + tolerance);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [categories, updateScrollButtons]);

  const handleScroll = (direction) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = Math.max(240, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-label="Categories" className="w-full">
      {loading ? (
        <div
          aria-label="Loading categories"
          className="flex items-center justify-start sm:justify-center gap-5 sm:gap-8 overflow-hidden py-2 px-2"
        >
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="flex flex-col items-center shrink-0 space-y-2 animate-pulse">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-ocean-blue border-2 border-ocean-teal/40" />
              <div className="h-3 w-14 bg-ocean-blue rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col sm:flex-row items-center justify-center gap-3 p-4 rounded-xl bg-ocean-blue border border-red-400/50 text-sm text-white shadow-sm"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchCategories}
            className="px-3.5 py-1.5 rounded-md bg-ocean-teal hover:bg-ocean-accent text-white text-xs font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-6 px-4 rounded-xl bg-ocean-blue/70 border border-ocean-teal/30 text-sm text-ocean-offwhite">
          No active categories available yet.
        </div>
      ) : (
        <div className="relative flex items-center">
          {/* Left Arrow Control (Desktop) */}
          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-ocean-blue border border-ocean-teal/60 text-white hover:bg-ocean-teal hover:border-ocean-accent shadow-md shrink-0 mr-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Horizontal Scrollable Categories Row */}
          <div
            ref={scrollContainerRef}
            onScroll={updateScrollButtons}
            className={`flex-1 flex items-start ${
              isOverflowing ? 'justify-start' : 'justify-start sm:justify-evenly'
            } gap-5 sm:gap-7 md:gap-8 lg:gap-10 overflow-x-auto scroll-smooth no-scrollbar touch-pan-x py-2 px-1`}
          >
            {categories.map((category) => (
              <button
                key={category._id}
                type="button"
                className="group flex flex-col items-center shrink-0 focus:outline-none"
                title={category.name}
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-ocean-blue border-2 border-ocean-teal group-hover:border-ocean-accent shadow-[0_4px_12px_rgba(0,0,0,0.25)] flex items-center justify-center overflow-hidden transition-colors">
                  {category.image?.url ? (
                    <img
                      src={category.image.url}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FallbackCategoryIcon />
                  )}
                </div>
                <span className="mt-2 text-xs sm:text-sm font-medium text-ocean-offwhite group-hover:text-white text-center max-w-[92px] sm:max-w-[108px] truncate transition-colors">
                  {category.name}
                </span>
              </button>
            ))}
          </div>

          {/* Right Arrow Control (Desktop) */}
          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-ocean-blue border border-ocean-teal/60 text-white hover:bg-ocean-teal hover:border-ocean-accent shadow-md shrink-0 ml-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
