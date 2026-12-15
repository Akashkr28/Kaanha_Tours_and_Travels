import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useConfig } from '../config/ConfigContext.jsx';
import logo from '../assets/logo.jpeg';

const REMEMBER_KEY = 'kaanha-admin-username';

const FEATURES = [
  { title: 'Trips & invoices', text: 'Create, edit and download GST invoices from anywhere.' },
  { title: 'Driver car rent', text: 'Bill drivers per day, tolls listed separately, UPI QR to pay.' },
  { title: 'Profit & loss', text: 'Monthly revenue, expenses and pending payments at a glance.' },
];

function friendlyError(err) {
  if (!err.response) return "Can't reach the server. Check your internet connection and try again.";
  if (err.response.status === 429) return err.response.data?.error || 'Too many attempts. Please wait and try again.';
  if (err.response.status === 401) return 'Wrong username or password. Please try again.';
  return err.response.data?.error || 'Sign in failed. Please try again.';
}

function Icon({ path, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {path}
    </svg>
  );
}

const icons = {
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  back: <path d="M15 18l-6-6 6-6" />,
};

export default function Login() {
  const { token, login } = useAuth();
  const { companyName } = useConfig();
  const navigate = useNavigate();
  const location = useLocation();
  const remembered = typeof window !== 'undefined' ? localStorage.getItem(REMEMBER_KEY) || '' : '';
  const [username, setUsername] = useState(remembered);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(Boolean(remembered));
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    (remembered ? passwordRef : usernameRef).current?.focus();
  }, [remembered]);

  if (token) {
    return <Navigate to={location.state?.from || '/'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      if (remember) localStorage.setItem(REMEMBER_KEY, username.trim());
      else localStorage.removeItem(REMEMBER_KEY);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(friendlyError(err));
      setPassword('');
      passwordRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const checkCaps = (e) => setCapsLock(Boolean(e.getModifierState?.('CapsLock')));

  return (
    <div className="flex min-h-screen bg-[#F7F5EF] text-[#1B2626]">
      {/* Brand panel (large screens) */}
      <aside className="relative hidden w-[46%] max-w-xl flex-col justify-between overflow-hidden bg-[#0E3B3C] p-10 text-white lg:flex">
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M-20 700 C 120 620, 60 480, 200 420 S 330 260, 260 140 S 300 -20, 420 -40" fill="none" stroke="#F0A04B" strokeWidth="3" strokeDasharray="2 14" strokeLinecap="round" />
          <path d="M-40 520 C 80 470, 140 380, 110 280 S 180 80, 360 40" fill="none" stroke="#fff" strokeWidth="1.5" />
          <circle cx="200" cy="420" r="7" fill="#F0A04B" />
          <circle cx="260" cy="140" r="7" fill="#F0A04B" />
        </svg>
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#F0A04B]/15 blur-3xl" aria-hidden="true" />

        <div className="relative flex items-center gap-3">
          <span className="rounded-xl bg-white p-1.5 shadow-lg">
            <img src={logo} alt="" className="h-12 w-auto rounded-md" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{companyName}</span>
        </div>

        <div className="relative">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F0A04B]">Staff area</p>
          <h2 className="mb-8 text-3xl font-semibold leading-tight">
            Everything for the business,
            <br />
            in one place.
          </h2>
          <ul className="space-y-5">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F0A04B] text-[#0E3B3C]">
                  <Icon path={icons.check} className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block font-medium">{f.title}</span>
                  <span className="block text-sm text-white/70">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/50">Jamshedpur, Jharkhand</p>
      </aside>

      {/* Sign-in form */}
      <main className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <a href="/" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-[#4A5A58] transition-colors hover:bg-black/5 hover:text-[#0E3B3C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3B3C]">
            <Icon path={icons.back} className="h-4 w-4" />
            Back to website
          </a>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-sm">
            {/* Compact brand header (small screens) */}
            <div className="mb-8 flex flex-col items-center text-center lg:hidden">
              <span className="mb-3 rounded-2xl bg-white p-2 shadow-md ring-1 ring-black/5">
                <img src={logo} alt="" className="h-16 w-auto rounded-lg" />
              </span>
              <p className="text-base font-semibold text-[#0E3B3C]">{companyName}</p>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[#0E3B3C]">Welcome back</h1>
            <p className="mb-7 mt-1 text-sm text-[#4A5A58]">Sign in to manage trips, invoices and bills.</p>

            {error && (
              <div role="alert" className="mb-5 flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                <Icon path={icons.alert} className="mt-px h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="username" className="mb-1.5 block text-sm font-medium">Username</label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#4A5A58]/70">
                    <Icon path={icons.user} className="h-[18px] w-[18px]" />
                  </span>
                  <input
                    id="username"
                    ref={usernameRef}
                    name="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="w-full rounded-lg border border-[#DCE3E0] bg-white py-2.5 pl-10 pr-3 text-[15px] shadow-sm transition-colors placeholder:text-[#4A5A58]/50 focus:border-[#0E3B3C] focus:outline-none focus:ring-2 focus:ring-[#0E3B3C]/20"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#4A5A58]/70">
                    <Icon path={icons.lock} className="h-[18px] w-[18px]" />
                  </span>
                  <input
                    id="password"
                    ref={passwordRef}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-[#DCE3E0] bg-white py-2.5 pl-10 pr-11 text-[15px] shadow-sm transition-colors focus:border-[#0E3B3C] focus:outline-none focus:ring-2 focus:ring-[#0E3B3C]/20"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={checkCaps}
                    onKeyUp={checkCaps}
                    onBlur={() => setCapsLock(false)}
                    aria-describedby={capsLock ? 'caps-warning' : undefined}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-1 my-1 flex w-9 items-center justify-center rounded-md text-[#4A5A58] transition-colors hover:bg-black/5 hover:text-[#0E3B3C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3B3C]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    <Icon path={showPassword ? icons.eyeOff : icons.eye} className="h-[18px] w-[18px]" />
                  </button>
                </div>
                {capsLock && (
                  <p id="caps-warning" className="mt-1.5 text-xs font-medium text-[#9A5A12]">Caps Lock is on</p>
                )}
              </div>

              <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-[#4A5A58]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-[#DCE3E0] accent-[#0E3B3C]"
                />
                Remember my username on this device
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0E3B3C] px-4 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#134C4D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0A04B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-[#4A5A58]">
              Staff only. Forgot your password? Ask the business owner to reset it.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
