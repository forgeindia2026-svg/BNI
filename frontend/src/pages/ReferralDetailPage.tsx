import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Phone } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { ReferralDetail, ReferralStatus } from '../types/referral';

const PIPELINE_STATUSES: ReferralStatus[] = [
  'NEW',
  'RECEIVED',
  'CONTACTED',
  'MEETING_SCHEDULED',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'CONVERTED',
  'NOT_CONVERTED',
  'CANCELLED',
];

export function ReferralDetailPage() {
  const { referralId } = useParams<{ referralId: string }>();
  const { user } = useAuth();
  const [detail, setDetail] = useState<ReferralDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversionSuccess, setConversionSuccess] = useState<string | null>(null);

  const [newStatus, setNewStatus] = useState<ReferralStatus>('CONTACTED');
  const [quotedValue, setQuotedValue] = useState('');
  const [comment, setComment] = useState('');

  const [dueAt, setDueAt] = useState('');
  const [followupNote, setFollowupNote] = useState('');

  // Conversion form
  const [closedValue, setClosedValue] = useState('');
  const [collectedAmount, setCollectedAmount] = useState('');
  const [conversionDate, setConversionDate] = useState(new Date().toISOString().slice(0, 10));
  const [conversionNotes, setConversionNotes] = useState('');

  const loadDetail = async () => {
    if (!referralId) return;
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<ReferralDetail>>(`/referrals/${referralId}`);
      setDetail(res.data.data);
      setNewStatus(res.data.data.referral.status);
    } catch {
      setError('Failed to load referral details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [referralId]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.patch(`/referrals/${referralId}/status`, {
        status: newStatus,
        quotedValue: quotedValue ? Number(quotedValue) : null,
        comment: comment || null,
      });
      setComment('');
      loadDetail();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to update status');
    }
  };

  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post(`/referrals/${referralId}/followups`, {
        dueAt: new Date(dueAt).toISOString(),
        note: followupNote,
      });
      setDueAt('');
      setFollowupNote('');
      loadDetail();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to add follow-up');
    }
  };

  const handleCompleteFollowup = async (followupId: string) => {
    try {
      await api.patch(`/referrals/${referralId}/followups/${followupId}/complete`);
      loadDetail();
    } catch {
      setError('Failed to complete follow-up');
    }
  };

  const handleSubmitConversion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConversionSuccess(null);
    try {
      await api.post(`/referrals/${referralId}/conversions`, {
        closedBusinessValue: Number(closedValue),
        collectedAmount: collectedAmount ? Number(collectedAmount) : null,
        conversionDate,
        notes: conversionNotes || null,
      });
      setConversionSuccess('Conversion submitted for admin verification!');
      setClosedValue('');
      setCollectedAmount('');
      setConversionNotes('');
      loadDetail();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to submit conversion');
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 text-sm text-slate-500">Loading referral...</div>
      </AppLayout>
    );
  }

  if (!detail) {
    return (
      <AppLayout>
        <div className="p-6 text-sm text-red-600">{error || 'Referral not found'}</div>
      </AppLayout>
    );
  }

  const r = detail.referral;
  const canManage = detail.canManage ?? false;

  return (
    <AppLayout>
      <div className="mb-4">
        <Link to="/referrals" className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Referrals
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}
      {conversionSuccess && (
        <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          {conversionSuccess}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Overview & Status Update */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-mono text-xs text-slate-500">{r.referralNumber}</div>
                <h1 className="text-xl font-bold text-slate-900">{r.requirement}</h1>
              </div>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {r.status.replace('_', ' ')}
              </span>
            </div>

            <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-slate-500">Referring Member</div>
                <div className="font-medium text-slate-900">{r.referringMemberName}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Recipient Member</div>
                <div className="font-medium text-slate-900">
                  {r.recipientMemberName} ({r.recipientBusinessName})
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Customer Details</div>
                <div className="font-medium text-slate-900">{r.customerName || 'Not submitted yet'}</div>
                {(r.customerPhone || r.customerEmail) && (
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span>{r.customerPhone} {r.customerEmail && `• ${r.customerEmail}`}</span>
                    {canManage && r.customerPhone && (
                      <a
                        href={`tel:${r.customerPhone}`}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                      >
                        <Phone className="h-3 w-3" />
                        Call
                      </a>
                    )}
                  </div>
                )}
              </div>
              <div>
                <div className="text-xs text-slate-500">Values (Estimate / Quoted)</div>
                <div className="font-medium text-slate-900">
                  Est: {r.estimatedValue != null ? `₹${r.estimatedValue.toLocaleString()}` : '—'} | Quoted:{' '}
                  {r.quotedValue != null ? `₹${r.quotedValue.toLocaleString()}` : '—'}
                </div>
              </div>
            </div>

            {r.description && (
              <div className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-700">
                {r.description}
              </div>
            )}
          </div>

          {!canManage && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-sky-900">
              <span className="font-bold">Tracking Only:</span> You referred this lead to{' '}
              <span className="font-bold">{r.recipientMemberName}</span>. Only the recipient member or an admin can update lead progress, schedule follow-ups, or submit conversions.
            </div>
          )}

          {/* Update Status (Recipient Member or Admin only) */}
          {canManage && (
          <form onSubmit={handleStatusUpdate} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Update Referral Progress</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as ReferralStatus)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {PIPELINE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st.replace('_', ' ')}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Quoted Value (optional)"
                value={quotedValue}
                onChange={(e) => setQuotedValue(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              placeholder="Progress comment / note"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Update Status
              </button>
            </div>
          </form>
          )}

          {/* Submit Conversion (Recipient Member only) */}
          {canManage && user?.roles.includes('BUSINESS_MEMBER') && r.status !== 'CANCELLED' && r.status !== 'NOT_CONVERTED' && (
            <form onSubmit={handleSubmitConversion} className="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
              <h2 className="mb-1 text-base font-semibold text-slate-900">Submit Business Conversion</h2>
              <p className="mb-4 text-xs text-slate-500">
                Won this referral? Submit the closed business value for admin verification.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="Closed Business Value (₹)"
                  value={closedValue}
                  onChange={(e) => setClosedValue(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Collected Amount (optional)"
                  value={collectedAmount}
                  onChange={(e) => setCollectedAmount(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  required
                  value={conversionDate}
                  onChange={(e) => setConversionDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                placeholder="Conversion notes / reference"
                value={conversionNotes}
                onChange={(e) => setConversionNotes(e.target.value)}
                className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Submit for Verification
                </button>
              </div>
            </form>
          )}

          {/* Status History */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Status History</h2>
            <div className="space-y-3">
              {detail.statusHistory.map((h) => (
                <div key={h.id} className="flex items-start justify-between border-l-2 border-brand-600 pl-3 text-sm">
                  <div>
                    <div className="font-medium text-slate-900">
                      {h.oldStatus ? `${h.oldStatus} → ` : ''}{h.newStatus}
                    </div>
                    {h.comment && <div className="text-xs text-slate-600">{h.comment}</div>}
                  </div>
                  <div className="text-xs text-slate-400">
                    {new Date(h.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Follow-ups */}
        <div className="space-y-6">
          {canManage && (
          <form onSubmit={handleAddFollowup} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-slate-900">Schedule Follow-up</h2>
            <input
              type="datetime-local"
              required
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Follow-up note..."
              value={followupNote}
              onChange={(e) => setFollowupNote(e.target.value)}
              className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Add Follow-up
            </button>
          </form>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-slate-900">Follow-ups</h2>
            {detail.followups.length === 0 ? (
              <p className="text-xs text-slate-500">No follow-ups scheduled.</p>
            ) : (
              <div className="space-y-3">
                {detail.followups.map((f) => (
                  <div key={f.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(f.dueAt).toLocaleString()}
                      </span>
                      {f.completedAt ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </span>
                      ) : canManage ? (
                        <button
                          onClick={() => handleCompleteFollowup(f.id)}
                          className="font-semibold text-brand-600 hover:underline"
                        >
                          Mark Done
                        </button>
                      ) : (
                        <span className="font-medium text-amber-600">Pending</span>
                      )}
                    </div>
                    <p className="mt-1.5 text-slate-600">{f.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
