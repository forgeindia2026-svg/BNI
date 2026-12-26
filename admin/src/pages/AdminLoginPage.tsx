import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AdminLoginPage() {
  const { user, loading, login, logout } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (
    !loading &&
    user &&
    user.roles.some((r) => r === 'SUPER_ADMIN' || r === 'REGION_ADMIN' || r === 'CHAPTER_ADMIN')
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedInUser = await login(identifier.trim(), password);
      const isAdmin = loggedInUser.roles.some(
        (r) => r === 'SUPER_ADMIN' || r === 'REGION_ADMIN' || r === 'CHAPTER_ADMIN'
      );
      if (!isAdmin) {
        await logout();
        setError('This portal is for Administrators only. Please use the Member Portal.');
        return;
      }
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const axiosErr = err as {
        message?: string;
        response?: { status?: number; data?: { message?: string } };
      };
      const status = axiosErr?.response?.status;
      const serverMsg = axiosErr?.response?.data?.message;
      const msg =
        serverMsg ||
        (!axiosErr?.response
          ? 'Cannot reach backend server on port 8080.'
          : status && status >= 500
          ? 'Server unavailable. Please check that the backend is running.'
          : status === 401
          ? 'Invalid admin credentials. Please try again.'
          : `Login failed (HTTP ${status || 'error'}).`);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-gradient-to-br from-[#070b14] via-[#0f172a] to-[#1e293b] px-4 py-10">
      {/* Subtle Gold & Navy Ambient Glow */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-brand-600/15 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-amber-500/20 bg-slate-900/90 shadow-2xl backdrop-blur-md">
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-brand-600 to-amber-500" />
        <div className="p-7 sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-lg font-extrabold text-white shadow-md ring-1 ring-amber-400/40">
              BNI
            </div>
            <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-300">
              Restricted Access
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-white">BNI Admin Console</h1>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              Super Admin, Region &amp; Chapter Admin Sign In
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200 ring-1 ring-rose-500/30 sm:text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                Admin Email or Mobile
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="admin@bni.local"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 pl-3.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 rounded-md p-1 text-slate-400 transition hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:from-amber-300 hover:to-amber-500 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In to Admin'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
