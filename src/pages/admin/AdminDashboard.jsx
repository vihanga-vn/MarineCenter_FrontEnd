import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    activeProducts: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [productsRes, categoriesRes] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
      ]);

      const products = productsRes.data || [];
      const categories = categoriesRes.data || [];

      const lowStock = products.filter(
        (p) => p.stockQuantity > 0 && p.stockQuantity <= (p.lowStockThreshold || 5)
      );
      const outOfStock = products.filter((p) => p.stockQuantity === 0);
      const active = products.filter((p) => p.isActive);

      setStats({
        totalProducts: products.length,
        totalCategories: categories.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        activeProducts: active.length,
      });

      setLowStockProducts(lowStock.slice(0, 5));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load dashboard metrics. Ensure backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-marine-teal border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-gray-400">Loading catalog statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-900/30 border border-rose-500/50 p-6 rounded-lg text-rose-200">
        <h2 className="text-lg font-bold mb-2">Error Connecting to API</h2>
        <p className="text-sm">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-md transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-wide">Dashboard Overview</h1>
        <p className="text-sm text-gray-400 mt-1">
          Marine Service Center spare-parts catalog and inventory status.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Products */}
        <div className="bg-marine-navy-light/60 border border-marine-teal/20 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Total Products
            </span>
            <span className="text-xl">⚙️</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats.totalProducts}</span>
            <span className="text-xs text-marine-teal-light font-medium">
              {stats.activeProducts} Active
            </span>
          </div>
          <Link
            to="/admin/products"
            className="mt-3 inline-block text-xs text-marine-teal-light hover:underline"
          >
            Manage Products →
          </Link>
        </div>

        {/* Total Categories */}
        <div className="bg-marine-navy-light/60 border border-marine-teal/20 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Categories
            </span>
            <span className="text-xl">📁</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats.totalCategories}</span>
            <span className="text-xs text-gray-400">Total Groups</span>
          </div>
          <Link
            to="/admin/categories"
            className="mt-3 inline-block text-xs text-marine-teal-light hover:underline"
          >
            Manage Categories →
          </Link>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-marine-navy-light/60 border border-amber-500/30 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
              Low Stock Warnings
            </span>
            <span className="text-xl">⚠️</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-amber-400">{stats.lowStockCount}</span>
            <span className="text-xs text-amber-300/80 font-medium">Needs Reorder</span>
          </div>
          <Link
            to="/admin/products"
            className="mt-3 inline-block text-xs text-amber-300 hover:underline"
          >
            View Low Stock →
          </Link>
        </div>

        {/* Out of Stock */}
        <div className="bg-marine-navy-light/60 border border-rose-500/30 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-300 uppercase tracking-wider">
              Out of Stock
            </span>
            <span className="text-xl">🚫</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-rose-400">{stats.outOfStockCount}</span>
            <span className="text-xs text-rose-300/80 font-medium">0 Units</span>
          </div>
          <Link
            to="/admin/products"
            className="mt-3 inline-block text-xs text-rose-300 hover:underline"
          >
            Review Depleted →
          </Link>
        </div>
      </div>

      {/* Quick Actions & Low Stock Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-marine-navy-light/40 border border-marine-teal/20 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white tracking-wide">Quick Operations</h2>
          <div className="space-y-2">
            <Link
              to="/admin/products"
              className="w-full flex items-center justify-between p-3 rounded-lg bg-marine-teal/20 hover:bg-marine-teal/30 border border-marine-teal/40 text-sm font-medium text-white transition"
            >
              <span>+ Add New Product</span>
              <span>→</span>
            </Link>
            <Link
              to="/admin/categories"
              className="w-full flex items-center justify-between p-3 rounded-lg bg-marine-navy-light hover:bg-marine-navy-light/80 border border-marine-teal/20 text-sm font-medium text-white transition"
            >
              <span>+ Add New Category</span>
              <span>→</span>
            </Link>
          </div>

          <div className="pt-4 border-t border-marine-teal/10">
            <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">
              System Policy Reminder
            </h3>
            <ul className="text-xs text-gray-400 space-y-1.5 list-disc list-inside">
              <li>Product prices are recorded strictly in whole Sri Lankan Rupees (LKR).</li>
              <li>Categories with active products cannot be permanently deleted.</li>
              <li>WhatsApp customer inquiries do not reduce physical stock.</li>
            </ul>
          </div>
        </div>

        {/* Low Stock Items Attention Box */}
        <div className="lg:col-span-2 bg-marine-navy-light/40 border border-marine-teal/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white tracking-wide">
              Inventory Attention List
            </h2>
            <Link
              to="/admin/products"
              className="text-xs text-marine-teal-light hover:underline font-medium"
            >
              View All Products
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-marine-teal/20 rounded-lg">
              <span className="text-2xl">✅</span>
              <p className="text-sm text-gray-300 mt-2 font-medium">
                All inventory levels are healthy
              </p>
              <p className="text-xs text-gray-500 mt-1">
                No products are currently at or below their alert threshold.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-marine-teal/20 text-xs text-gray-400 uppercase tracking-wider">
                    <th className="py-2.5 px-3">Part #</th>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Brand</th>
                    <th className="py-2.5 px-3 text-right">Available Stock</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-marine-teal/10">
                  {lowStockProducts.map((item) => (
                    <tr key={item._id} className="hover:bg-marine-navy-light/50 transition">
                      <td className="py-2.5 px-3 font-mono text-xs font-semibold text-white">
                        {item.partNumber}
                      </td>
                      <td className="py-2.5 px-3 text-gray-200">{item.name}</td>
                      <td className="py-2.5 px-3 text-gray-300">{item.brand}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-amber-400">
                        {item.stockQuantity} / {item.lowStockThreshold || 5}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
                          Low Stock
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
