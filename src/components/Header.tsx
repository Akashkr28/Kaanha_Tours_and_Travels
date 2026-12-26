import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogIn, Menu, Phone, X } from 'lucide-react';
import Logo from './Logo';
import { phoneLink, site } from '../data/site';
import { navLinks } from '../data/nav';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'relative inline-flex min-h-tap items-center px-1 text-[15px] font-medium transition-colors',
    'after:absolute after:inset-x-1 after:bottom-2 after:h-0.5 after:rounded-full after:transition-transform',
    isActive
      ? 'text-saffron after:scale-x-100 after:bg-saffron'
      : 'text-white/85 hover:text-white after:scale-x-0 after:bg-saffron',
  ].join(' ');

export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the menu on navigation
  useEffect(() => setOpen(false), [location.pathname]);

  // Keyboard support: Escape closes, Tab is kept inside the open menu
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const focusables = () =>
      Array.from(
        menu?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [],
      ).concat(toggleRef.current ? [toggleRef.current] : []);
    focusables()[0]?.focus();
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 bg-teal text-white">
      <div className="container-site flex h-[72px] items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-4 whitespace-nowrap xl:gap-7">
            {navLinks.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* Billing admin login (separate app at /admin, so a plain link) */}
          <a
            href="/admin/"
            rel="nofollow"
            className="hidden min-h-tap items-center gap-1.5 rounded-pill px-3 text-[15px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Admin
          </a>
          <a
            href={phoneLink}
            className="btn-primary hidden px-5 sm:inline-flex"
            aria-label={`Call ${site.phone.display}`}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex h-tap w-tap items-center justify-center rounded-pill text-white hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={menuRef}
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-teal-dark lg:hidden"
      >
        <nav aria-label="Mobile" className="container-site py-6">
          <ul className="flex flex-col">
            {navLinks.map((l) => (
              <li key={l.to} className="border-b border-white/10">
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    `flex min-h-[56px] items-center font-heading text-2xl font-bold ${
                      isActive
                        ? 'text-saffron underline decoration-2 underline-offset-8'
                        : 'text-white'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <a href={phoneLink} className="btn-primary mt-8 w-full">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {site.phone.display}
          </a>
          <a href="/admin/" rel="nofollow" className="btn-ghost-light mt-3 w-full">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Admin login
          </a>
        </nav>
      </div>
    </header>
  );
}
