import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: '📊' },
    { label: 'Products', path: '/admin/products', icon: '⚙️' },
    { label: 'Categories', path: '/admin/categories', icon: '📁' },
  ];

  return (
    <div className="min-h-screen bg-marine-navy text-gray-100 flex flex-col md:flex-row">
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between bg-marine-navy-dark px-4 py-3 border-b border-marine-teal/20">
        <div className="flex items-center space-x-2">
          <span className="text-xl">⚓</span>
          <span className="font-bold text-white tracking-wide text-sm">MARINE CENTER ADMIN</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-300 hover:text-white p-2 focus:outline-none focus:ring-2 focus:ring-marine-teal"
          aria-label="Toggle Navigation"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } md:block md:w-64 bg-marine-navy-dark border-r border-marine-teal/20 flex flex-col justify-between shrink-0`}
      >
        <div>
          {/* Logo / Header */}
          <div className="hidden md:flex items-center space-x-3 px-6 py-5 border-b border-marine-teal/20">
            <span className="text-2xl">⚓</span>
            <div>
              <h1 className="font-bold text-white text-base tracking-wider leading-none">
                MARINE CENTER
              </h1>
              <span className="text-[10px] text-marine-teal-light tracking-widest font-semibold uppercase">
                Admin Console
              </span>
            </div>
          </div>

          {/* Nav links */}
          <nav className="p-4 space-y-1.5" aria-label="Admin Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-marine-teal text-white shadow-md shadow-marine-teal/20'
                      : 'text-gray-300 hover:bg-marine-navy-light hover:text-white'
                  }`
                }
              >
                <span className="text-base">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-marine-teal/20 space-y-3">
          <div className="px-3 py-2 bg-marine-navy/80 rounded-md border border-marine-teal/10 text-xs">
            <div className="flex items-center space-x-2 text-marine-teal-light font-semibold">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Dev Mode Active</span>
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              Auth bypass enabled for local administration.
            </p>
          </div>

          <Link
            to="/"
            className="flex items-center justify-center space-x-2 text-xs text-gray-400 hover:text-marine-teal-light transition-colors py-1"
          >
            <span>←</span>
            <span>Return to Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex items-center justify-between bg-marine-navy-light/40 px-8 py-4 border-b border-marine-teal/20">
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <span>Admin</span>
            <span>/</span>
            <span className="text-marine-teal-light font-medium">Control Panel</span>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs bg-marine-teal/20 text-marine-teal-light px-2.5 py-1 rounded-full border border-marine-teal/30">
              LKR Store Catalog
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
