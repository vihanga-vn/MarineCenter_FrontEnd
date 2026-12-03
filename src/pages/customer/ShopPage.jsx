import { useState, useEffect, useCallback, useMemo } from 'react';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import ProductCard from '../../components/ProductCard';
import ShopSidebarFilter from '../../components/ShopSidebarFilter';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Updates' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState('newest');

  const fetchShopData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productService.getAll({ isActive: true }),
        categoryService.getAll({ isActive: true }),
      ]);

      const rawProducts = Array.isArray(productsRes?.data) ? productsRes.data : [];
      const rawCategories = Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];

      setProducts(rawProducts.filter((p) => p.isActive !== false));
      setCategories(rawCategories.filter((c) => c.isActive !== false));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load store catalogue. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShopData();
  }, [fetchShopData]);

  // Derive unique sorted brands from active database products
  const uniqueBrands = useMemo(() => {
    const brandSet = new Set();
    products.forEach((p) => {
      if (p.brand && typeof p.brand === 'string' && p.brand.trim()) {
        brandSet.add(p.brand.trim());
      }
    });
    return Array.from(brandSet).sort((a, b) => a.localeCompare(b));
  }, [products]);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-6 sm:py-8">
      <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start">
        {/* Left Sidebar (~20% on desktop, ~25% on tablet, collapsible on mobile) */}
        <div className="w-full md:w-1/4 lg:w-1/5 shrink-0">
          <ShopSidebarFilter brands={uniqueBrands} categories={categories} loading={loading} />
        </div>

        {/* Right Product Listing (~80% on desktop) */}
        <div className="w-full md:w-3/4 lg:w-4/5 flex-1 space-y-6">
          {/* Header & Sorting Panel */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-ocean-teal/30">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Shop Spare Parts
              </h1>
              {!loading && !error && (
                <p className="text-xs sm:text-sm text-ocean-offwhite/75 mt-1">
                  Showing {products.length} {products.length === 1 ? 'product' : 'products'}
                </p>
              )}
            </div>

            {/* Sorting Dropdown UI */}
            <div className="flex items-center space-x-2.5 self-start sm:self-auto">
              <label
                htmlFor="shop-sort-select"
                className="text-xs sm:text-sm font-medium text-ocean-offwhite whitespace-nowrap"
              >
                Sort by:
              </label>
              <select
                id="shop-sort-select"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="rounded-lg border border-ocean-teal/60 bg-ocean-blue text-white text-xs sm:text-sm font-medium px-3 py-2 focus:outline-none focus:border-ocean-accent focus:ring-1 focus:ring-ocean-accent"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-ocean-navy text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Grid States */}
          {loading ? (
            <div
              aria-label="Loading store products"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-ocean-blue border border-ocean-teal/30 p-4 space-y-3 animate-pulse"
                >
                  <div className="w-full aspect-square rounded-xl bg-ocean-navy/60" />
                  <div className="h-4 bg-ocean-navy/60 rounded w-3/4" />
                  <div className="h-3 bg-ocean-navy/60 rounded w-1/2" />
                  <div className="h-5 bg-ocean-navy/60 rounded w-1/3 mt-2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col sm:flex-row items-center justify-center gap-3 p-6 rounded-xl bg-ocean-blue border border-red-400/50 text-sm text-white shadow-sm"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={fetchShopData}
                className="px-4 py-1.5 rounded-md bg-ocean-teal hover:bg-ocean-accent text-white text-xs font-semibold transition-colors"
              >
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-xl bg-ocean-blue/70 border border-ocean-teal/30 text-sm text-ocean-offwhite">
              No active products available in the store right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

