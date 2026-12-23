import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, ChevronRight, Copy, ExternalLink, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { Member } from '../types/organisation';
import type { Referral, ReferralStatus } from '../types/referral';

const STATUS_OPTIONS: ReferralStatus[] = [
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

export function ReferralsPage() {
  const { user } = useAuth();
  const isMember = user?.roles.includes('BUSINESS_MEMBER') ?? false;

  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [direction, setDirection] = useState<'ALL' | 'GIVEN' | 'RECEIVED'>('ALL');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Created link banner
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Form
  const [recipientMemberId, setRecipientMemberId] = useState('');
  const [requirement, setRequirement] = useState('');
  const [showOptionalCustomer, setShowOptionalCustomer] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [description, setDescription] = useState('');

  const loadReferrals = async (dir = direction, st = statusFilter) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('direction', dir);
      if (st) params.set('status', st);
      const res = await api.get<ApiResponse<Referral[]>>(`/referrals?${params.toString()}`);
      setReferrals(res.data.data);
    } catch {
      setError('Failed to load referrals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReferrals();
    if (isMember) {
      api.get<ApiResponse<Member[]>>('/members').then((res) => {
        const others = res.data.data.filter((m) => m.userId !== user?.id);
        setMembers(others);
        if (others.length > 0) setRecipientMemberId(others[0].id);
      });
    }
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedLink(null);
    try {
      const res = await api.post<ApiResponse<Referral>>('/referrals', {
        recipientMemberId,
        requirement,
        customerName: customerName || null,
        customerPhone: customerPhone || null,
        customerEmail: customerEmail || null,
        estimatedValue: estimatedValue ? Number(estimatedValue) : null,
        description: description || null,
      });
      const token = res.data.data.publicReferralToken;
      if (token) {
        setCreatedLink(`${window.location.origin}/public/referrals/${token}`);
      }
      setRequirement('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setEstimatedValue('');
      setDescription('');
      setShowForm(false);
      loadReferrals();
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } }; message?: string };
      const msg = e2?.response?.data?.message || e2?.message;
      setError(msg || 'Failed to create referral');
    }
  };

  const copyLink = () => {
    if (!createdLink) return;
    navigator.clipboard.writeText(createdLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Referrals</h1>
          <p className="text-sm text-slate-600">
            Create referrals, share secure public enquiry links, and track pipeline progress.
          </p>
        </div>
        {isMember && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Create Referral
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {createdLink && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="text-sm font-semibold text-emerald-900">
            Referral Created! Share this secure link with your customer:
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              readOnly
              value={createdLink}
              className="flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-800"
            />
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Hi, please fill your requirement using this link and our specialist will contact you: ${createdLink}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
            >
              Share WhatsApp
            </a>
            <a
              href={createdLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Preview
            </a>
          </div>
        </div>
      )}

      {showForm && isMember && (
        <form onSubmit={handleCreate} className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-1 text-base font-semibold text-slate-900">New Business Referral</h2>
          <p className="mb-4 text-xs text-slate-500">
            Select the chapter member and requirement to generate a private customer enquiry link.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <select
              required
              value={recipientMemberId}
              onChange={(e) => setRecipientMemberId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select Recipient Member</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} — {m.businessName} ({m.categoryName})
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Business Requirement (e.g. IT Website)"
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowOptionalCustomer(!showOptionalCustomer)}
            className="mt-3 text-xs font-semibold text-brand-700 hover:underline"
          >
            {showOptionalCustomer
              ? '− Hide optional customer details'
              : '+ Optional: Add customer details directly (leave blank to let customer fill link)'}
          </button>

          {showOptionalCustomer && (
            <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  placeholder="Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Customer Phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  placeholder="Customer Email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Estimated Value (INR)"
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Opportunity description / notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Create & Generate Link
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {isMember ? (
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {(['ALL', 'GIVEN', 'RECEIVED'] as const).map((dir) => (
              <button
                key={dir}
                onClick={() => {
                  setDirection(dir);
                  loadReferrals(dir, statusFilter);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  direction === dir ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            loadReferrals(direction, e.target.value);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Native CRM List (Desktop untouched) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:hidden">
        {loading ? (
          <div className="p-6 text-center text-xs text-slate-500">Loading referrals...</div>
        ) : referrals.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No referrals found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {referrals.map((r) => {
              const isGivenByMe = r.referringMemberName === user?.fullName;
              const statusStyle =
                r.status === 'CONVERTED'
                  ? { badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' }
                  : r.status === 'NOT_CONVERTED' || r.status === 'CANCELLED'
                  ? { badge: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' }
                  : r.status === 'RECEIVED' || r.status === 'CONTACTED'
                  ? { badge: 'bg-sky-50 text-sky-700', dot: 'bg-sky-500' }
                  : { badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' };

              return (
                <Link
                  key={r.id}
                  to={`/referrals/${r.id}`}
                  className="flex items-center gap-3 px-4 py-3.5 transition active:bg-slate-50"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isGivenByMe
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {isGivenByMe ? (
                      <ArrowUpRight className="h-5 w-5" />
                    ) : (
                      <ArrowDownLeft className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold capitalize text-slate-900">
                        {r.requirement}
                      </span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${statusStyle.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                        {r.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="mt-0.5 truncate text-xs text-slate-600">
                      <span className="font-medium text-slate-800">{r.referringMemberName}</span> →{' '}
                      <span className="font-medium text-slate-800">{r.recipientMemberName}</span>
                      <span className="text-slate-400"> · {r.recipientCategoryName}</span>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="truncate">
                        {r.customerName
                          ? `${r.customerName}${r.customerPhone ? ` · ${r.customerPhone}` : ''}`
                          : 'Awaiting customer form'}
                      </span>
                      <span className="shrink-0 font-mono text-[10px]">
                        {new Date(r.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                </Link>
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
              <th className="px-5 py-3">Requirement</th>
              <th className="px-5 py-3">Referring → Recipient</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Est. Value</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-6 text-center text-slate-500">Loading referrals...</td>
              </tr>
            ) : referrals.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-6 text-center text-slate-500">No referrals found.</td>
              </tr>
            ) : (
              referrals.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-800">{r.referralNumber}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{r.requirement}</td>
                  <td className="px-5 py-3 text-xs text-slate-700">
                    <div>{r.referringMemberName} → <span className="font-semibold">{r.recipientMemberName}</span></div>
                    <div className="text-slate-500">{r.recipientBusinessName} ({r.recipientCategoryName})</div>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-700">
                    <div>{r.customerName || 'Pending customer form'}</div>
                    {r.customerPhone && <div className="text-slate-500">{r.customerPhone}</div>}
                  </td>
                  <td className="px-5 py-3 text-slate-700">
                    {r.estimatedValue != null ? `₹${r.estimatedValue.toLocaleString()}` : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {r.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={`/referrals/${r.id}`}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      Manage →
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
