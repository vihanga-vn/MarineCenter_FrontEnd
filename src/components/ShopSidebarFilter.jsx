import { useState } from 'react';

export default function ShopSidebarFilter({ brands = [], categories = [], loading = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const filterContent = (
    <div className="space-y-6">
      {/* Brands Filter Group */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-ocean-offwhite/80">
          Brands
        </h3>
        {loading ? (
          <div className="space-y-2 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-ocean-navy/60 rounded w-3/4" />
            ))}
          </div>
        ) : brands.length === 0 ? (
          <p className="text-xs text-ocean-offwhite/60">No brands available</p>
        ) : (
          <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const id = `brand-${brand.toLowerCase().replace(/\s+/g, '-')}`;
              return (
                <li key={brand}>
                  <label
                    htmlFor={id}
                    className="flex items-center space-x-2.5 text-sm text-ocean-offwhite hover:text-white cursor-pointer select-none"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      className="w-4 h-4 rounded border-ocean-teal/60 bg-ocean-navy text-ocean-accent accent-ocean-accent focus:ring-ocean-accent focus:ring-offset-0"
                    />
                    <span className="truncate">{brand}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-ocean-teal/25" />

      {/* Categories Filter Group */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-ocean-offwhite/80">
          Categories
        </h3>
        {loading ? (
          <div className="space-y-2 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-ocean-navy/60 rounded w-3/4" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-xs text-ocean-offwhite/60">No categories available</p>
        ) : (
          <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {categories.map((category) => {
              const id = `category-${category._id}`;
              return (
                <li key={category._id}>
                  <label
                    htmlFor={id}
                    className="flex items-center space-x-2.5 text-sm text-ocean-offwhite hover:text-white cursor-pointer select-none"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      className="w-4 h-4 rounded border-ocean-teal/60 bg-ocean-navy text-ocean-accent accent-ocean-accent focus:ring-ocean-accent focus:ring-offset-0"
                    />
                    <span className="truncate">{category.name}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <aside aria-label="Filter Products" className="w-full">
      {/* Mobile Collapsible Toggle */}
      <div className="md:hidden mb-4">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-ocean-blue border border-ocean-teal/40 text-white text-sm font-bold shadow-sm"
        >
          <span>Filter Products</span>
          <svg
            className={`w-4 h-4 transition-transform ${mobileOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {mobileOpen && (
          <div className="mt-2 rounded-xl bg-ocean-blue/90 border border-ocean-teal/30 p-4 shadow-md">
            {filterContent}
          </div>
        )}
      </div>

      {/* Tablet & Desktop Sidebar */}
      <div className="hidden md:block rounded-2xl bg-ocean-blue/80 border border-ocean-teal/30 p-5 shadow-md">
        <h2 className="text-base lg:text-lg font-bold text-white border-b border-ocean-teal/30 pb-3 mb-5">
          Filter Products
        </h2>
        {filterContent}
      </div>
    </aside>
  );
}

