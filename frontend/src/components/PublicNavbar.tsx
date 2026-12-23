import { useState } from 'react';
import { ArrowRight, HelpCircle, Home, Info, Mail, Menu, ShieldCheck, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function PublicNavbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/about', label: 'Why BNI Sadhum', icon: Info },
    { to: '/process', label: 'Our Process', icon: HelpCircle },
    { to: '/contact', label: 'Contact Us', icon: Mail },
  ];

  return (
    <>
      {/* Top Dark Utility Bar (Desktop) */}
      <div className="hidden border-b border-white/10 bg-[#0B1120] px-6 py-2 text-xs text-slate-300 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
              BNI Sadhum — Official Referral &amp; Business Network
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="transition hover:text-white">Membership Inquiry</Link>
            <span className="text-slate-600">|</span>
            <Link to={user ? '/dashboard' : '/login'} className="font-semibold text-amber-400 transition hover:text-amber-300">
              {user ? 'Dashboard' : 'Member Login'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar — Dark Navy & Gold Theme */}
      <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#171219] text-white shadow-lg backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-extrabold tracking-tight text-white shadow-sm ring-1 ring-amber-400/30">
              BNI
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-white">BNI SADHUM</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                Business Network
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-200 md:flex">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`transition hover:text-amber-400 ${
                  location.pathname === item.to ? 'text-amber-400' : ''
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to={user ? '/dashboard' : '/login'}
              className="hidden rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm ring-1 ring-amber-400/30 transition hover:bg-brand-700 sm:inline-flex"
            >
              {user ? 'Go to Dashboard' : 'Member Login'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-amber-400 transition hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Compact Floating Mobile Menu Card */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed right-3 top-3 z-10 w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-xs font-extrabold text-white">
                  BNI
                </div>
                <span className="text-sm font-extrabold text-slate-900">BNI SADHUM</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="space-y-1 p-3 text-sm font-medium text-slate-700">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                      active
                        ? 'bg-brand-50 font-semibold text-brand-700'
                        : 'hover:bg-slate-50 hover:text-brand-600'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-slate-100 bg-slate-50 p-3">
              <Link
                to={user ? '/dashboard' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                {user ? 'Go to Dashboard' : 'Member Login'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
