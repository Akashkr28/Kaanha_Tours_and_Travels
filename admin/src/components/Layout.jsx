import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useConfig } from '../config/ConfigContext.jsx';
import Icon from './Icon.jsx';
import logo from '../assets/logo.jpeg';

const navGroups = [
  {
    label: null,
    items: [
      { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
      { to: '/bookings', label: 'Website bookings', icon: 'calendar' },
    ],
  },
  {
    label: 'Billing',
    items: [
      { to: '/new-trip', label: 'New trip', icon: 'plus' },
      { to: '/trips', label: 'All trips', icon: 'route' },
      { to: '/invoices', label: 'Invoices', icon: 'invoice' },
      { to: '/driver-rent', label: 'Driver car rent', icon: 'car' },
    ],
  },
  {
    label: 'Money',
    items: [
      { to: '/pnl', label: 'Profit & loss', icon: 'chart' },
      { to: '/expenses', label: 'Expenses', icon: 'wallet' },
    ],
  },
  {
    label: 'People & setup',
    items: [
      { to: '/customers', label: 'Customers', icon: 'users' },
      { to: '/drivers', label: 'Drivers', icon: 'steering' },
      { to: '/rate-cards', label: 'Rate cards', icon: 'tag' },
      { to: '/settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

const linkClasses = ({ isActive }) =>
  `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-white/10 text-white shadow-[inset_3px_0_0_var(--color-accent-400)]'
      : 'text-brand-100/75 hover:bg-white/5 hover:text-white'
  }`;

// Desktop: fixed sidebar. Phones/tablets (below lg): top bar with a menu button that
// slides the same sidebar in over the page.
export default function Layout() {
  const { user, logout } = useAuth();
  const { companyName } = useConfig();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const displayName = user?.name || user?.username || '';

  // Close the menu after navigating, and on Escape
  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="flex h-dvh flex-col bg-canvas lg:flex-row">
      {/* Top bar on small screens */}
      <header className="flex items-center justify-between gap-3 bg-brand-800 px-3 py-2 text-white lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src={logo} alt="" className="h-9 w-auto rounded-md bg-white p-0.5" />
          <span className="truncate font-heading text-[15px] font-semibold">{companyName}</span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          aria-label="Open menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10"
        >
          <Icon name="menu" className="h-6 w-6" />
        </button>
      </header>

      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-brand-950/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col overflow-y-auto bg-brand-800 text-white transition-transform duration-200 lg:static lg:w-64 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 rounded-lg bg-white p-1 shadow">
              <img src={logo} alt="" className="h-10 w-auto rounded" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-[15px] font-semibold leading-tight">{companyName}</p>
              <p className="text-xs text-brand-200/70">Billing admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-brand-100 hover:bg-white/10 lg:hidden"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 px-3 py-2" aria-label="Admin">
          {navGroups.map((group) => (
            <div key={group.label || 'main'}>
              {group.label && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-200/50">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} className={linkClasses}>
                    {({ isActive }) => (
                      <>
                        <Icon
                          name={item.icon}
                          className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-accent-400' : 'text-brand-200/60 group-hover:text-brand-100'}`}
                        />
                        {item.label}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mx-3 mb-3 mt-4 space-y-1 border-t border-white/10 pt-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-brand-100/75 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Icon name="external" className="h-[18px] w-[18px] text-brand-200/60" />
            View website
          </a>
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-400 text-sm font-semibold uppercase text-brand-900">
              {displayName.slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-white">{displayName}</span>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              title="Log out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-brand-100/75 hover:bg-white/10 hover:text-white"
            >
              <Icon name="logout" className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
