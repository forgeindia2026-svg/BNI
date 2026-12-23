import { useEffect, useState } from 'react';
import {
  Award,
  BadgeIndianRupee,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Search,
  Share2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppLayout } from '../components/AppLayout';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { DashboardSummary } from '../types/conversion';

export function DashboardPage() {
  const { user } = useAuth();
  const isAdmin =
    user?.roles.includes('SUPER_ADMIN') ||
    user?.roles.includes('REGION_ADMIN') ||
    user?.roles.includes('CHAPTER_ADMIN');

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [memberQuery, setMemberQuery] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState<{ src: string; name: string; subtitle?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = async (from = fromDate, to = toDate) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set('fromDate', from);
      if (to) params.set('toDate', to);
      const res = await api.get<ApiResponse<DashboardSummary>>(
        `/dashboard/summary?${params.toString()}`
      );
      setSummary(res.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const exportCsv = async (type: 'referrals' | 'conversions') => {
    const res = await api.get(`/reports/${type}/export`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-report.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      {/* Executive Welcome Banner */}
      <div className="mb-5 overflow-hidden rounded-2xl border border-slate-700/40 bg-gradient-to-r from-[#0a0f1d] via-[#132238] to-[#1e3a5f] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {user?.roles.join(' • ').replace(/_/g, ' ')}
            </span>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
              Welcome, {user?.fullName}
            </h1>
            <p className="mt-1 text-xs text-slate-200 sm:text-sm">
              Real-time chapter overview, referral pipeline, and verified business performance.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <Link
                to="/chapters"
                className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                Chapters
              </Link>
            )}
            <Link
              to="/members"
              className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              Members
            </Link>
            <Link
              to="/referrals"
              className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-neutral-950 transition hover:bg-amber-300"
            >
              Referrals
            </Link>
          </div>
        </div>
      </div>

      {/* Filters & CSV Export Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              loadSummary(e.target.value, toDate);
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          <span className="text-xs text-slate-500">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              loadSummary(fromDate, e.target.value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportCsv('referrals')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-brand-600" />
            Referrals CSV
          </button>
          <button
            onClick={() => exportCsv('conversions')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-600" />
            Conversions CSV
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          <p className="font-semibold">{error}</p>
          <button
            type="button"
            onClick={() => loadSummary()}
            className="mt-3 rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : loading || !summary ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading dashboard metrics...
        </div>
      ) : (
        <div className="space-y-5">
          {/* Colorful KPI Grid */}
          <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${isAdmin ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
            {isAdmin && (
              <>
                <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50 to-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-rose-800">Chapters</span>
                    <div className="rounded-lg bg-brand-600 p-1.5 text-white">
                      <Building2 className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-2 text-2xl font-extrabold text-slate-900">
                    {summary.totalChapters}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600">
                    Regions: {summary.totalRegions}
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 to-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-indigo-800">Active Members</span>
                    <div className="rounded-lg bg-indigo-600 p-1.5 text-white">
                      <Users className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-2 text-2xl font-extrabold text-slate-900">
                    {summary.totalActiveMembers}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600">
                    Verified network members
                  </div>
                </div>
              </>
            )}

            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-amber-900">Total Referrals</span>
                <div className="rounded-lg bg-amber-500 p-1.5 text-white">
                  <Share2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                {summary.totalReferrals}
              </div>
              <div className="mt-1 text-[11px] text-slate-600">
                Open: {summary.openReferrals} • Conv: {summary.convertedReferrals}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-emerald-900">Verified Business</span>
                <div className="rounded-lg bg-emerald-600 p-1.5 text-white">
                  <BadgeIndianRupee className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-emerald-700">
                ₹{summary.verifiedClosedBusinessValue.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-slate-600">
                Approved: {summary.verifiedConversionsCount}
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50 to-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-sky-900">Estimates / Quotes</span>
                <div className="rounded-lg bg-sky-600 p-1.5 text-white">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
                ₹{summary.totalEstimatedValue.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-slate-600">
                Quoted: ₹{summary.totalQuotedValue.toLocaleString()}
              </div>
            </div>

            <div className="rounded-2xl border border-purple-200/80 bg-gradient-to-br from-purple-50 to-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-purple-900">Conversion Rate</span>
                <div className="rounded-lg bg-purple-600 p-1.5 text-white">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                {summary.conversionRatePercent}%
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
                <Clock className="h-3 w-3 shrink-0" />
                Pending: {summary.pendingVerifications}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-bold text-slate-900">Referral Status Distribution</h2>
              {summary.statusBreakdown.length === 0 ? (
                <div className="rounded-xl bg-slate-50 py-8 text-center text-xs text-slate-500">
                  No referral activity yet. Create your first referral to see analytics.
                </div>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.statusBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#c81e1e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-bold text-slate-900">Monthly Verified Closed Business (₹)</h2>
              {summary.monthlyTrend.length === 0 ? (
                <div className="rounded-xl bg-slate-50 py-8 text-center text-xs text-slate-500">
                  No verified conversions yet. Approved deals will appear here.
                </div>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="verifiedValue" fill="#059669" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Volume-wise Member Income & BNI Profit Leaderboard */}
          {(() => {
            const allMembers = summary.memberVolumes || [];
            const totalBniProfit = allMembers.reduce((acc, m) => acc + Number(m.closedBusinessValue || 0), 0);
            const maxVolume = Math.max(...allMembers.map((m) => Number(m.closedBusinessValue || 0)), 1);
            const q = memberQuery.trim().toLowerCase();
            const filteredMembers = q
              ? allMembers.filter(
                  (m) =>
                    m.fullName.toLowerCase().includes(q) ||
                    m.businessName.toLowerCase().includes(q) ||
                    m.categoryName.toLowerCase().includes(q)
                )
              : allMembers;

            return (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {/* Header */}
                <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-amber-500" />
                      <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                        Member Business Volume &amp; BNI Profit
                      </h2>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {allMembers.length} active members • Ranked by verified closed business
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:justify-start">
                      <span className="font-medium text-slate-500">Total BNI Profit</span>
                      <span className="font-bold tabular-nums text-emerald-600">
                        ₹{totalBniProfit.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="relative sm:w-56">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={memberQuery}
                        onChange={(e) => setMemberQuery(e.target.value)}
                        placeholder="Search member or category..."
                        className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Column Labels */}
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:px-6">
                  <span>Rank &amp; Member</span>
                  <div className="flex items-center gap-8">
                    <span className="hidden sm:inline">Activity</span>
                    <span>BNI Profit</span>
                  </div>
                </div>

                {filteredMembers.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500">
                    No matching members found.
                  </div>
                ) : (
                  <div className="max-h-[520px] divide-y divide-slate-100 overflow-y-auto">
                    {filteredMembers.map((m, idx) => {
                      const rank = allMembers.indexOf(m) + 1;
                      const value = Number(m.closedBusinessValue || 0);
                      const collected = Number(m.collectedAmount || 0);
                      const pct = value > 0 ? Math.max(4, Math.round((value / maxVolume) * 100)) : 0;
                      const initials = m.fullName
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      const sameBizAndCat =
                        m.businessName.trim().toLowerCase() === m.categoryName.trim().toLowerCase();

                      return (
                        <div
                          key={m.memberId || idx}
                          className="px-4 py-3 transition hover:bg-slate-50/80 sm:px-6"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`w-6 shrink-0 text-center text-xs font-bold tabular-nums ${
                                  rank === 1
                                    ? 'text-amber-600'
                                    : rank === 2
                                    ? 'text-slate-600'
                                    : rank === 3
                                    ? 'text-amber-800'
                                    : 'text-slate-400'
                                }`}
                              >
                                {String(rank).padStart(2, '0')}
                              </span>

                              {m.profilePhotoUrl ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewPhoto({
                                      src: m.profilePhotoUrl!,
                                      name: m.fullName,
                                      subtitle: sameBizAndCat ? m.categoryName : `${m.businessName} · ${m.categoryName}`,
                                    })
                                  }
                                  className="shrink-0 rounded-full transition hover:scale-105 focus:outline-none"
                                  title="View profile photo"
                                >
                                  <img
                                    src={m.profilePhotoUrl}
                                    alt={m.fullName}
                                    className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-200 hover:ring-brand-500"
                                  />
                                </button>
                              ) : (
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                                  {initials}
                                </div>
                              )}

                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-slate-900">
                                  {m.fullName}
                                </div>
                                <div className="truncate text-xs capitalize text-slate-500">
                                  {sameBizAndCat ? m.categoryName : `${m.businessName} · ${m.categoryName}`}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-8">
                              <div className="hidden text-right text-xs text-slate-500 sm:block">
                                <span className="font-semibold text-slate-700">{m.approvedDeals}</span> Deals ·{' '}
                                <span className="font-semibold text-slate-700">{m.referralsReceived}</span> Recv ·{' '}
                                <span className="font-semibold text-slate-700">{m.referralsGiven}</span> Given
                              </div>

                              <div className="text-right">
                                <div
                                  className={`text-sm font-bold tabular-nums ${
                                    value > 0 ? 'text-emerald-600' : 'text-slate-900'
                                  }`}
                                >
                                  ₹{value.toLocaleString('en-IN')}
                                </div>
                                <div className="text-[11px] tabular-nums text-slate-400 sm:hidden">
                                  {m.approvedDeals} Deals · {m.referralsReceived} Recv
                                </div>
                                {collected > 0 && (
                                  <div className="hidden text-[11px] tabular-nums text-slate-400 sm:block">
                                    Collected ₹{collected.toLocaleString('en-IN')}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {value > 0 && (
                            <div className="mt-2 ml-9 h-1 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {previewPhoto && (
        <PhotoLightbox
          src={previewPhoto.src}
          name={previewPhoto.name}
          subtitle={previewPhoto.subtitle}
          onClose={() => setPreviewPhoto(null)}
        />
      )}
    </AppLayout>
  );
}
