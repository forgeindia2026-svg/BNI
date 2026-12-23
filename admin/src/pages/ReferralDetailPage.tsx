import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { ReferralDetail, ReferralStatus } from '../types/referral';

const STAGE_META: Record<
  ReferralStatus,
  { label: string; hint: string; badgeClass: string }
> = {
  NEW: {
    label: 'Link Created',
    hint: 'Waiting for customer to fill the referral form',
    badgeClass: 'bg-slate-100 text-slate-700',
  },
  RECEIVED: {
    label: 'New Lead Received',
    hint: 'Call the customer now and update status',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  CONTACTED: {
    label: 'Customer Contacted',
    hint: 'Spoke with customer',
    badgeClass: 'bg-sky-100 text-sky-800',
  },
  MEETING_SCHEDULED: {
    label: 'Meeting Scheduled',
    hint: 'Demo or meeting fixed',
    badgeClass: 'bg-indigo-100 text-indigo-800',
  },
  QUOTATION_SENT: {
    label: 'Quote Sent',
    hint: 'Price / proposal shared with customer',
    badgeClass: 'bg-purple-100 text-purple-800',
  },
  NEGOTIATION: {
    label: 'In Discussion',
    hint: 'Finalizing deal terms',
    badgeClass: 'bg-orange-100 text-orange-800',
  },
  CONVERTED: {
    label: 'Deal Won',
    hint: 'Business closed successfully',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
  NOT_CONVERTED: {
    label: 'Not Interested',
    hint: 'Customer declined / did not close',
    badgeClass: 'bg-rose-100 text-rose-700',
  },
  CANCELLED: {
    label: 'Cancelled',
    hint: 'Lead cancelled',
    badgeClass: 'bg-slate-200 text-slate-600',
  },
};

const QUICK_ACTION_STAGES: { status: ReferralStatus; label: string }[] = [
  { status: 'CONTACTED', label: 'Called Customer' },
  { status: 'MEETING_SCHEDULED', label: 'Meeting Fixed' },
  { status: 'QUOTATION_SENT', label: 'Quote Sent' },
  { status: 'NEGOTIATION', label: 'Negotiating' },
  { status: 'CONVERTED', label: 'Deal Won' },
  { status: 'NOT_CONVERTED', label: 'Not Converted' },
];

export function ReferralDetailPage() {
  const { referralId } = useParams<{ referralId: string }>();
  const [detail, setDetail] = useState<ReferralDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [conversionSuccess, setConversionSuccess] = useState<string | null>(null);

  const [newStatus, setNewStatus] = useState<ReferralStatus>('CONTACTED');
  const [quotedValue, setQuotedValue] = useState('');
  const [comment, setComment] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  const [dueAt, setDueAt] = useState('');
  const [followupNote, setFollowupNote] = useState('');

  // Conversion form
  const [closedValue, setClosedValue] = useState('');
  const [collectedAmount, setCollectedAmount] = useState('');
  const [conversionDate, setConversionDate] = useState(new Date().toISOString().slice(0, 10));
  const [conversionNotes, setConversionNotes] = useState('');
  const [savingConversion, setSavingConversion] = useState(false);

  const loadDetail = async () => {
    if (!referralId) return;
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<ReferralDetail>>(`/referrals/${referralId}`);
      setDetail(res.data.data);
      const current = res.data.data.referral.status;
      setNewStatus(current === 'NEW' || current === 'RECEIVED' ? 'CONTACTED' : current);
      if (res.data.data.referral.quotedValue != null) {
        setQuotedValue(String(res.data.data.referral.quotedValue));
      }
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
    setStatusSuccess(null);
    setSavingStatus(true);
    try {
      await api.patch(`/referrals/${referralId}/status`, {
        status: newStatus,
        quotedValue: quotedValue ? Number(quotedValue) : null,
        comment: comment || null,
      });
      setComment('');
      setStatusSuccess(`Updated to "${STAGE_META[newStatus].label}"`);
      loadDetail();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to update status');
    } finally {
      setSavingStatus(false);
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
    setSavingConversion(true);
    try {
      await api.post(`/referrals/${referralId}/conversions`, {
        closedBusinessValue: Number(closedValue),
        collectedAmount: collectedAmount ? Number(collectedAmount) : null,
        conversionDate,
        notes: conversionNotes || null,
      });
      setConversionSuccess('Closed business submitted for admin verification!');
      setClosedValue('');
      setCollectedAmount('');
      setConversionNotes('');
      loadDetail();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to submit conversion');
    } finally {
      setSavingConversion(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 text-sm text-slate-500">Loading lead details...</div>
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
  const currentMeta = STAGE_META[r.status] || STAGE_META.NEW;

  return (
    <AppLayout>
      <div className="mb-4 flex items-center justify-between">
        <Link
          to="/referrals"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Referrals
        </Link>
        <span className="font-mono text-xs font-semibold text-slate-400">{r.referralNumber}</span>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}
      {statusSuccess && (
        <div className="mb-4 rounded-xl bg-sky-50 px-4 py-3 text-xs font-semibold text-sky-800 ring-1 ring-sky-200">
          {statusSuccess}
        </div>
      )}
      {conversionSuccess && (
        <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {conversionSuccess}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left Column: Lead Summary + Simple Actions */}
        <div className="space-y-5 lg:col-span-2">
          {/* 1. Clear Lead Overview Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-gradient-to-r from-[#0a0f1d] to-[#1e3a5f] px-5 py-4 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Lead Requirement
                  </div>
                  <h1 className="mt-0.5 text-lg font-extrabold sm:text-xl">{r.requirement}</h1>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${currentMeta.badgeClass}`}>
                  {currentMeta.label}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">{currentMeta.hint}</p>
            </div>

            <div className="p-5 space-y-4">
              {/* Who Referred -> Whom */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/70">
                <span>
                  <span className="text-slate-400">From:</span> {r.referringMemberName}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-amber-500" />
                <span>
                  <span className="text-slate-400">To:</span> {r.recipientMemberName} ({r.recipientBusinessName})
                </span>
              </div>

              {/* Customer Contact Box */}
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Customer Lead Details
                    </div>
                    <div className="flex items-center gap-1.5 text-base font-extrabold text-slate-900">
                      <User className="h-4 w-4 text-emerald-600" />
                      {r.customerName || 'Waiting for customer to fill link'}
                    </div>
                    {r.customerPhone && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">{r.customerPhone}</span>
                        {r.customerEmail && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {r.customerEmail}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {canManage && r.customerPhone && (
                    <a
                      href={`tel:${r.customerPhone}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <Phone className="h-4 w-4" />
                      Call Customer
                    </a>
                  )}
                </div>

                {r.description && (
                  <div className="mt-3 flex items-start gap-2 border-t border-emerald-200/60 pt-2.5 text-xs text-slate-700">
                    <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{r.description}</span>
                  </div>
                )}
              </div>

              {/* Quote / Estimate Summary */}
              {(r.estimatedValue != null || r.quotedValue != null) && (
                <div className="flex flex-wrap gap-3 text-xs">
                  {r.estimatedValue != null && (
                    <div className="rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                      Estimate: ₹{r.estimatedValue.toLocaleString()}
                    </div>
                  )}
                  {r.quotedValue != null && (
                    <div className="rounded-lg bg-amber-50 px-3 py-1.5 font-bold text-amber-800 ring-1 ring-amber-200">
                      Quoted Price: ₹{r.quotedValue.toLocaleString()}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {!canManage && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3.5 text-xs font-medium text-sky-900">
              <span className="font-bold">Live Tracking:</span> You referred this customer to{' '}
              <span className="font-bold">{r.recipientMemberName}</span>. Whenever they call or update the deal stage, you can see the live status below.
            </div>
          )}

          {/* 2. Step 1: One-Tap Progress Update (Recipient Member or Admin only) */}
          {canManage && (
            <form
              onSubmit={handleStatusUpdate}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Step 1: Update Lead Status
                </h2>
                <p className="text-xs text-slate-500">
                  Tap where this lead is right now, add quote/note if needed, and save.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {QUICK_ACTION_STAGES.map((stage) => {
                  const selected = newStatus === stage.status;
                  return (
                    <button
                      key={stage.status}
                      type="button"
                      onClick={() => setNewStatus(stage.status)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                        selected
                          ? 'border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-600'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {stage.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                    Quote Amount (₹) — Optional
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 5000"
                    value={quotedValue}
                    onChange={(e) => setQuotedValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                    Short Note — Optional
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Called customer, sent quote"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={savingStatus}
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
                >
                  {savingStatus ? 'Saving...' : 'Save Lead Status'}
                </button>
              </div>
            </form>
          )}

          {/* 3. Step 2: Record Closed Business */}
          {canManage && (
            <form
              onSubmit={handleSubmitConversion}
              className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <IndianRupee className="h-4 w-4 text-emerald-600" />
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Step 2: Deal Completed? Enter Final Amount
                  </h2>
                  <p className="text-xs text-slate-600">
                    When the customer pays / closes the deal, submit the final value for admin approval.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    Final Deal Value (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g. 10000"
                    value={closedValue}
                    onChange={(e) => setClosedValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    Collected Now (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={collectedAmount}
                    onChange={(e) => setCollectedAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                    Closed Date
                  </label>
                  <input
                    type="date"
                    required
                    value={conversionDate}
                    onChange={(e) => setConversionDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  placeholder="Invoice / deal note (optional)"
                  value={conversionNotes}
                  onChange={(e) => setConversionNotes(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={savingConversion}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {savingConversion ? 'Submitting...' : 'Submit Closed Business'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Follow-up Reminder + Clean Timeline */}
        <div className="space-y-5">
          {canManage && (
            <form
              onSubmit={handleAddFollowup}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-extrabold text-slate-900">Follow-up Reminder</h2>
              </div>
              <div className="space-y-2.5">
                <input
                  type="datetime-local"
                  required
                  value={dueAt}
                  onChange={(e) => setDueAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Call back at 5 PM"
                  value={followupNote}
                  onChange={(e) => setFollowupNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Set Reminder
                </button>
              </div>
            </form>
          )}

          {/* Follow-ups list */}
          {detail.followups.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-extrabold text-slate-900">Scheduled Reminders</h3>
              <ul className="space-y-2.5">
                {detail.followups.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{f.note}</div>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {new Date(f.dueAt).toLocaleString()}
                      </div>
                    </div>
                    {f.completedAt ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : canManage ? (
                      <button
                        onClick={() => handleCompleteFollowup(f.id)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                      >
                        Done
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Clean Activity Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-extrabold text-slate-900">Activity Timeline</h2>
            <div className="space-y-3">
              {detail.statusHistory.map((h) => {
                const toLabel = STAGE_META[h.newStatus]?.label || h.newStatus;
                return (
                  <div
                    key={h.id}
                    className="border-l-2 border-brand-500 pl-3 text-xs"
                  >
                    <div className="font-bold text-slate-900">{toLabel}</div>
                    {h.comment && (
                      <div className="mt-0.5 text-slate-600">{h.comment}</div>
                    )}
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {new Date(h.createdAt).toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
