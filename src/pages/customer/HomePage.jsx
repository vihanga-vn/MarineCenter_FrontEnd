import HeroBanner from '../../components/HeroBanner';
import CategoriesCarousel from '../../components/CategoriesCarousel';
import HotDealsSection from '../../components/HotDealsSection';

export default function HomePage() {
  return (
    <div className="w-full">
      <HeroBanner />
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-8 space-y-10">
        <CategoriesCarousel />
        <HotDealsSection />
      </div>
    </div>
  );
}
