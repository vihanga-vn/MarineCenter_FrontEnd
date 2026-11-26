import { Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ProductManagement from '../pages/admin/ProductManagement';
import CategoryManagement from '../pages/admin/CategoryManagement';

function StarterPlaceholder() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-marine-navy text-white">
      <div className="max-w-md rounded-lg border border-marine-teal/30 bg-marine-navy-light/50 p-8 shadow-xl backdrop-blur-sm space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-white">{t('brand.name')}</h1>
          <p className="mt-1 text-sm text-marine-teal-light">{t('brand.tagline')}</p>
        </div>

        <div className="rounded border border-marine-teal/20 bg-marine-navy/80 p-3 text-xs text-gray-300 text-left space-y-1">
          <p className="font-semibold text-marine-teal-light">{t('status.title')}</p>
          <p>{t('status.ready')}</p>
        </div>

        <div className="pt-2">
          <Link
            to="/admin"
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-marine-teal hover:bg-marine-teal-light text-white text-sm font-semibold rounded-lg shadow-md shadow-marine-teal/20 transition"
          >
            <span>Go to Admin Console</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StarterPlaceholder />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<ProductManagement />} />
        <Route path="categories" element={<CategoryManagement />} />
      </Route>
    </Routes>
  );
}
