import bannerImg from '../assets/banner.jpg';

export default function HeroBanner() {
  return (
    <section aria-label="Promotional Banner" className="w-full overflow-hidden">
      <div className="relative w-full bg-ocean-navy">
        <img
          src={bannerImg}
          alt="We have every boat spare part you're looking for - Genuine parts and accessories for Yamaha, Parsun, Mercury"
          className="w-full h-auto block select-none"
        />

        {/* Subtle bottom fade into #10263B deep navy section below */}
        <div
          aria-hidden="true"
          data-testid="banner-bottom-fade"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(16, 38, 59, 0) 0%, rgba(16, 38, 59, 0.35) 55%, rgba(16, 38, 59, 0.85) 85%, #10263B 100%)',
          }}
        />

        {/* Overlay Shop Now Button positioned on the right side */}
        <div className="absolute inset-y-0 right-3 sm:right-8 md:right-12 lg:right-16 z-10 flex items-center">
          <button
            type="button"
            className="inline-flex items-center space-x-1.5 sm:space-x-2 bg-ocean-offwhite hover:bg-white text-ocean-navy hover:text-ocean-teal font-bold px-3 py-1.5 sm:px-5 sm:py-2 md:px-7 md:py-2.5 rounded-full shadow-lg border-2 border-ocean-accent text-[11px] sm:text-sm md:text-base transition-colors"
          >
            <span>Shop Now</span>
            <span aria-hidden="true" className="text-sm sm:text-base md:text-lg leading-none">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
