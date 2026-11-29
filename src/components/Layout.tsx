import { MapPin } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { isSupabaseConfigured } from '../services/supabase';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/report', label: 'Report' },
  { to: '/dashboard', label: 'My reports' },
  { to: '/map', label: 'Map' },
  { to: '/admin', label: 'Admin' },
];

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-ink">
            <MapPin aria-hidden className="h-5 w-5" />
            Street Issues
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-1 text-sm">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center rounded px-3 font-medium ${
                    isActive ? 'bg-brand text-ink' : 'text-muted hover:bg-soft'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      {!isSupabaseConfigured && (
        <p role="alert" className="bg-warning-bg px-4 py-2 text-center text-sm text-warning">
          The app is not connected to Supabase. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
        </p>
      )}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-4 text-sm text-muted">
          Street Issues. Report it. Track it. Fix it.
        </div>
      </footer>
    </div>
  );
}
