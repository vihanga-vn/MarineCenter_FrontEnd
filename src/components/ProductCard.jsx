import { formatLkrPrice } from '../utils/productUtils';

function FallbackProductIcon() {
  return (
    <svg
      className="w-16 h-16 sm:w-20 sm:h-20 text-ocean-navy/80"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="8" fill="currentColor" fillOpacity="0.15" />
      <path d="M32 10v8M32 46v8M10 32h8M46 32h8M16.4 16.4l5.7 5.7M41.9 41.9l5.7 5.7M47.6 16.4l-5.7 5.7M22.1 41.9l-5.7 5.7" />
      <circle cx="32" cy="32" r="18" strokeDasharray="4 4" />
    </svg>
  );
}

export default function ProductCard({ product, className = '' }) {
  const imageUrl = product.image?.url || product.category?.image?.url || null;

  return (
    <article
      className={`rounded-2xl bg-white border border-ocean-teal/20 shadow-[0_8px_24px_rgba(0,0,0,0.22)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-shadow p-3.5 sm:p-4 flex flex-col justify-between ${className}`.trim()}
    >
      {/* Product Image Area with + Button in bottom-right */}
      <div className="relative w-full aspect-square rounded-xl bg-ocean-offwhite flex items-center justify-center overflow-hidden p-4">
        {imageUrl ? (
          <img src={imageUrl} alt={product.name} className="w-full h-full object-contain" />
        ) : (
          <FallbackProductIcon />
        )}

        <button
          type="button"
          aria-label={`Add ${product.name}`}
          className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-lg bg-white hover:bg-ocean-teal text-ocean-navy hover:text-white border border-gray-200 hover:border-ocean-teal shadow-sm flex items-center justify-center transition-colors"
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
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      {/* Product Name, Part No, and LKR Price */}
      <div className="pt-3.5 flex-1 flex flex-col justify-between">
        <div>
          <h3
            title={product.name}
            className="text-base font-bold text-ocean-navy line-clamp-2 min-h-[2.75rem] leading-snug"
          >
            {product.name}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate">
            Part No: {product.partNumber || 'N/A'}
          </p>
        </div>

        <p className="text-lg font-extrabold text-ocean-navy mt-2.5">
          {formatLkrPrice(product.price)}
        </p>
      </div>
    </article>
  );
}

