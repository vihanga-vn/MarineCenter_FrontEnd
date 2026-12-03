import { useState, useEffect, useCallback } from 'react';
import productService from '../services/productService';
import { selectRandomProducts } from '../utils/productUtils';
import ProductCard from './ProductCard';

const MAX_DISPLAY_COUNT = 5;

export default function HotDealsSection() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHotDeals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await productService.getAll({ isActive: true });
      const items = Array.isArray(response?.data) ? response.data : [];
      const activeItems = items.filter((product) => product.isActive !== false);
      setDeals(selectRandomProducts(activeItems, MAX_DISPLAY_COUNT));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHotDeals();
  }, [fetchHotDeals]);

  return (
    <section aria-labelledby="hot-deals-heading" className="w-full space-y-5">
      <div className="flex items-center justify-between">
        <h2
          id="hot-deals-heading"
          className="text-xl sm:text-2xl font-bold tracking-tight text-white"
        >
          This Week Hot Deals
        </h2>
      </div>

      {loading ? (
        <div
          aria-label="Loading hot deals"
          className="flex overflow-x-auto gap-4 pb-2 no-scrollbar lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible"
        >
          {[1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="w-56 sm:w-60 shrink-0 lg:w-auto rounded-xl bg-ocean-blue border border-ocean-teal/30 p-3.5 space-y-3 animate-pulse"
            >
              <div className="w-full aspect-square rounded-lg bg-ocean-navy/60" />
              <div className="h-4 bg-ocean-navy/60 rounded w-3/4" />
              <div className="flex items-center justify-between pt-2">
                <div className="h-4 bg-ocean-navy/60 rounded w-1/3" />
                <div className="h-7 bg-ocean-navy/60 rounded w-14" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col sm:flex-row items-center justify-center gap-3 p-5 rounded-xl bg-ocean-blue border border-red-400/50 text-sm text-white shadow-sm"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchHotDeals}
            className="px-4 py-1.5 rounded-md bg-ocean-teal hover:bg-ocean-accent text-white text-xs font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      ) : deals.length === 0 ? (
        <div className="text-center py-8 px-4 rounded-xl bg-ocean-blue/70 border border-ocean-teal/30 text-sm text-ocean-offwhite">
          No active products available right now.
        </div>
      ) : (
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 no-scrollbar lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible">
          {deals.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              className="w-56 sm:w-60 shrink-0 snap-start lg:w-auto"
            />
          ))}
        </div>
      )}
    </section>
  );
}
