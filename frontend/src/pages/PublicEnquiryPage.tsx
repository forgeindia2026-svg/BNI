import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowRight, CheckCircle2, Clock, Lock, Mail, MessageSquare, Phone, ShieldCheck, User } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { API_ORIGIN } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { PublicReferralProfile } from '../types/referral';

export function PublicEnquiryPage() {
  const { token } = useParams<{ token: string }>();
  const [profile, setProfile] = useState<PublicReferralProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [enquiryDetails, setEnquiryDetails] = useState('');
  const [preferredContactTime, setPreferredContactTime] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    axios
      .get<ApiResponse<PublicReferralProfile>>(`${API_ORIGIN}/api/v1/public/referrals/${token}`)
      .then((res) => {
        setProfile(res.data.data);
        if (res.data.data.alreadySubmitted) setSubmitted(true);
      })
      .catch(() => setError('This referral link is invalid or has expired.'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await axios.post(`${API_ORIGIN}/api/v1/public/referrals/${token}/enquiries`, {
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        enquiryDetails,
        preferredContactTime: preferredContactTime || null,
        consentGiven,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to submit enquiry. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading referral details...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <h1 className="text-lg font-bold text-slate-900">Referral Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* Executive Dark Navy & Gold Top Banner */}
      <div className="bg-gradient-to-br from-[#0a0f1d] via-[#111827] to-[#1e293b] px-4 pb-20 pt-8 text-white sm:pt-10">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-sm font-extrabold text-white shadow-lg ring-1 ring-amber-400/40">
              BNI
            </div>
            <div>
              <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                {profile.categoryName}
              </span>
              <h1 className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Service Enquiry
              </h1>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur">
            <div className="text-xs text-slate-200">
              <span className="text-slate-400">Requested Service:</span>{' '}
              <span className="font-bold text-amber-300">{profile.requirement}</span>
            </div>
            <div className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
              <Lock className="h-3 w-3" />
              Private &amp; Confidential
            </div>
          </div>
        </div>
      </div>

      {/* Elevated Main Card */}
      <div className="mx-auto -mt-12 max-w-xl px-4">
        {submitted ? (
          <div className="rounded-3xl border border-emerald-200/80 bg-white p-8 text-center shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">Enquiry Submitted Successfully</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Thank you! Your request for <span className="font-semibold text-slate-900">{profile.requirement}</span> has been received. Our verified specialist will call you shortly.
            </p>
            <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Your contact details are kept strictly confidential.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="text-lg font-extrabold text-slate-900">Submit Your Details</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Fill in your contact information below and our specialist will reach out to you.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700 ring-1 ring-red-200">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Your Name *</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    required
                    placeholder="Enter your full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Mobile Number *</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    required
                    type="tel"
                    placeholder="Enter 10-digit mobile"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email (optional)</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Preferred Contact Time</label>
                <div className="relative">
                  <Clock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    placeholder="e.g. Morning 10 AM - 12 PM"
                    value={preferredContactTime}
                    onChange={(e) => setPreferredContactTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Enquiry Details *</label>
              <div className="relative">
                <MessageSquare className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <textarea
                  required
                  rows={3}
                  value={enquiryDetails}
                  onChange={(e) => setEnquiryDetails(e.target.value)}
                  placeholder="Briefly describe your requirement..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15"
                />
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-600">
              <input
                type="checkbox"
                required
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
              />
              <span>
                I consent to share my contact and enquiry details with our verified specialist for follow-up regarding this enquiry.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:from-brand-500 hover:to-brand-600 disabled:opacity-60"
            >
              {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
