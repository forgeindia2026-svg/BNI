import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, loading, login, logout } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && user.roles.includes('BUSINESS_MEMBER')) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedInUser = await login(identifier.trim(), password);
      const isMember = loggedInUser.roles.includes('BUSINESS_MEMBER');
      if (!isMember) {
        await logout();
        setError('Admin accounts must sign in via the separate Admin Portal (/admin).');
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
          ? 'Cannot reach backend server. Make sure backend (8080) and frontend (http://localhost:5173) are running.'
          : status && status >= 500
          ? 'Server unavailable. Please check that the backend is running on port 8080.'
          : status === 401
          ? 'Invalid credentials. Please try again.'
          : `Login failed (HTTP ${status || 'error'}).`);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-slate-100 px-4 py-10">
      {/* Bright Modern Corporate Architectural Background */}
      <img
        src="/login-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-white/35 backdrop-blur-[2px]" />

      {/* Back to Home Link */}
      <div className="relative z-10 mx-auto mb-4 w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs backdrop-blur transition hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Website
        </Link>
      </div>

      {/* Elevated Login Card */}
      <div className="relative z-10 mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/60 bg-white/95 shadow-2xl backdrop-blur-md">
        <div className="h-1.5 w-full bg-gradient-to-r from-brand-600 via-amber-500 to-brand-700" />
        <div className="p-7 sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-lg font-extrabold text-white shadow-md">
              BNI
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Member Portal</h1>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Lock className="h-3 w-3 text-brand-600" />
              Sign in with your member email or mobile number
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700 ring-1 ring-red-200 sm:text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Email or Mobile Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="member@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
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
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 rounded-md p-1 text-slate-400 transition hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-3 text-sm font-bold text-white shadow-md shadow-brand-600/25 transition hover:from-brand-700 hover:to-brand-800 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
