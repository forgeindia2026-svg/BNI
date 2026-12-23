import { useEffect, useState } from 'react';
import { BadgeIndianRupee, CheckCircle2, Download, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { BusinessConversion, VerificationStatus } from '../types/conversion';

export function ConversionsPage() {
  const { user } = useAuth();
  const canVerify =
    user?.roles.includes('SUPER_ADMIN') || user?.roles.includes('CHAPTER_ADMIN');

  const [conversions, setConversions] = useState<BusinessConversion[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConversions = async (st = statusFilter) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (st) params.set('status', st);
      const res = await api.get<ApiResponse<BusinessConversion[]>>(
        `/conversions?${params.toString()}`
      );
      setConversions(res.data.data);
    } catch {
      setError('Failed to load conversions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversions();
  }, []);

  const handleVerify = async (id: string) => {
    setError(null);
    try {
      await api.patch(`/conversions/${id}/verify`);
      loadConversions();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to verify conversion');
    }
  };

  const handleReject = async (id: string) => {
    const reason = window.prompt('Enter rejection reason:');
    if (!reason || !reason.trim()) return;
    setError(null);
    try {
      await api.patch(`/conversions/${id}/reject`, { reason });
      loadConversions();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to reject conversion');
    }
  };

  const downloadCsv = async () => {
    const res = await api.get('/reports/conversions/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'conversions-report.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Business Conversions</h1>
          <p className="text-sm text-slate-600">
            Track closed business submissions and admin verification status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              loadConversions(e.target.value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            {(['PENDING_VERIFICATION', 'APPROVED', 'REJECTED'] as VerificationStatus[]).map((st) => (
              <option key={st} value={st}>
                {st.replace('_', ' ')}
              </option>
            ))}
          </select>

          <button
            onClick={downloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {/* Summary Strip */}
      {(() => {
        const approvedVal = conversions
          .filter((c) => c.verificationStatus === 'APPROVED')
          .reduce((acc, c) => acc + Number(c.closedBusinessValue || 0), 0);
        const pendingCnt = conversions.filter((c) => c.verificationStatus === 'PENDING_VERIFICATION').length;
        return (
          <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-4">
            <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-white p-3.5 shadow-2xs sm:p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 sm:text-[11px]">
                Approved
              </div>
              <div className="mt-1 text-base font-extrabold text-slate-900 sm:text-xl">
                ₹{approvedVal.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-white p-3.5 shadow-2xs sm:p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 sm:text-[11px]">
                Pending
              </div>
              <div className="mt-1 text-base font-extrabold text-slate-900 sm:text-xl">
                {pendingCnt}
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50 to-white p-3.5 shadow-2xs sm:p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 sm:text-[11px]">
                Total Deals
              </div>
              <div className="mt-1 text-base font-extrabold text-slate-900 sm:text-xl">
                {conversions.length}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Mobile Native Card List (Desktop untouched) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:hidden">
        {loading ? (
          <div className="p-6 text-center text-xs text-slate-500">Loading conversions...</div>
        ) : conversions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <BadgeIndianRupee className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900">No conversions yet</h3>
            <p className="mt-1 text-xs text-slate-500">
              Close a referral deal and submit it for admin verification to see it here.
            </p>
            <Link
              to="/referrals"
              className="mt-4 inline-flex items-center rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
            >
              Go to Referrals →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {conversions.map((c) => {
              const badgeCls =
                c.verificationStatus === 'APPROVED'
                  ? 'bg-emerald-50 text-emerald-700'
                  : c.verificationStatus === 'REJECTED'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-amber-50 text-amber-700';

              return (
                <div key={c.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900">
                        {c.recipientBusinessName}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500">
                        {c.requirement} • <span className="font-mono">{c.referralNumber}</span>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeCls}`}>
                      {c.verificationStatus.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-extrabold text-emerald-700">
                        ₹{c.closedBusinessValue.toLocaleString('en-IN')}
                      </span>
                      {c.collectedAmount != null && (
                        <span className="ml-2 text-slate-500">
                          (Collected ₹{c.collectedAmount.toLocaleString('en-IN')})
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">{c.conversionDate}</span>
                  </div>

                  {c.rejectionReason && (
                    <div className="mt-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-700">
                      Reason: {c.rejectionReason}
                    </div>
                  )}

                  {canVerify && c.verificationStatus === 'PENDING_VERIFICATION' && (
                    <div className="mt-3 flex gap-2 border-t border-slate-100 pt-2.5">
                      <button
                        onClick={() => handleVerify(c.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verify
                      </button>
                      <button
                        onClick={() => handleReject(c.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Ref #</th>
              <th className="px-5 py-3">Business & Requirement</th>
              <th className="px-5 py-3">Closed Value</th>
              <th className="px-5 py-3">Collected</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Status</th>
              {canVerify && <th className="px-5 py-3 text-right">Verification</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-6 text-center text-slate-500">Loading conversions...</td>
              </tr>
            ) : conversions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-6 text-center text-slate-500">No conversions found.</td>
              </tr>
            ) : (
              conversions.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-800">{c.referralNumber}</td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-900">{c.recipientBusinessName}</div>
                    <div className="text-xs text-slate-500">{c.requirement} • {c.chapterName}</div>
                  </td>
                  <td className="px-5 py-3 font-semibold text-slate-900">
                    ₹{c.closedBusinessValue.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {c.collectedAmount != null ? `₹${c.collectedAmount.toLocaleString()}` : '—'}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{c.conversionDate}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        c.verificationStatus === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : c.verificationStatus === 'REJECTED'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {c.verificationStatus.replace('_', ' ')}
                    </span>
                    {c.rejectionReason && (
                      <div className="mt-1 text-[11px] text-red-600">Reason: {c.rejectionReason}</div>
                    )}
                  </td>
                  {canVerify && (
                    <td className="px-5 py-3 text-right">
                      {c.verificationStatus === 'PENDING_VERIFICATION' ? (
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleVerify(c.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verify
                          </button>
                          <button
                            onClick={() => handleReject(c.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Processed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
