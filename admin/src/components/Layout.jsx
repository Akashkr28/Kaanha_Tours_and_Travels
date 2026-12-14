import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useConfig } from '../config/ConfigContext.jsx';
import logo from '../assets/logo.jpeg';

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/new-trip', label: 'New Trip' },
  { to: '/trips', label: 'All Trips' },
  { to: '/invoices', label: 'Invoices' },
  { to: '/driver-rent', label: 'Driver Car Rent' },
  { to: '/pnl', label: 'Profit & Loss' },
  { to: '/expenses', label: 'Expenses' },
  { to: '/customers', label: 'Customers' },
  { to: '/drivers', label: 'Drivers' },
  { to: '/rate-cards', label: 'Rate Cards' },
  { to: '/settings', label: 'Settings' },
];

const linkClasses = ({ isActive }) =>
  `block rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`;

// Desktop: fixed sidebar. Phones/tablets (below lg): top bar with a menu button that
// slides the same sidebar in over the page.
export default function Layout() {
  const { user, logout } = useAuth();
  const { companyName } = useConfig();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the menu after navigating, and on Escape
  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="flex h-dvh flex-col bg-slate-50 lg:flex-row">
      {/* Top bar on small screens */}
      <header className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-2 text-white lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <img src={logo} alt="" className="h-9 w-auto rounded bg-white p-0.5" />
          <span className="truncate text-sm font-semibold">{companyName}</span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          className="inline-flex h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-slate-800"
        >
          Menu
        </button>
      </header>

      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto bg-slate-900 text-white transition-transform lg:static lg:w-60 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between px-4 py-5">
          <div>
            <img src={logo} alt={companyName} className="mb-2 h-12 w-auto rounded bg-white p-1" />
            <h1 className="text-lg font-semibold">{companyName}</h1>
            <p className="text-xs text-slate-400">Internal invoicing tool</p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="inline-flex h-11 items-center rounded-md px-2 text-sm text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            Close
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClasses}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 px-4 py-4">
          <p className="text-sm text-slate-300">{user?.name || user?.username}</p>
          <button type="button" onClick={logout} className="mt-2 text-xs text-slate-400 hover:text-white">
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
