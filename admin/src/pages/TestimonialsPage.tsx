import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Plus, XCircle } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { Member } from '../types/organisation';

interface TestimonialItem {
  id: string;
  submittedByName: string;
  submittedByBusiness: string;
  forMemberName: string;
  forMemberBusiness: string;
  content: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export function TestimonialsPage() {
  const { user } = useAuth();
  const isMember = user?.roles.includes('BUSINESS_MEMBER') ?? false;
  const isAdmin =
    user?.roles.includes('SUPER_ADMIN') || user?.roles.includes('CHAPTER_ADMIN');

  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [forMemberId, setForMemberId] = useState('');
  const [content, setContent] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<TestimonialItem[]>>('/testimonials');
      setItems(res.data.data);
    } catch {
      setError('Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (isMember) {
      api.get<ApiResponse<Member[]>>('/members').then((res) => {
        const others = res.data.data.filter((m) => m.userId !== user?.id);
        setMembers(others);
        if (others.length > 0) setForMemberId(others[0].id);
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/testimonials', { forMemberId, content });
      setContent('');
      setShowForm(false);
      loadData();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to submit testimonial');
    }
  };

  const handleModerate = async (id: string, action: 'approve' | 'reject') => {
    try {
      await api.patch(`/admin/testimonials/${id}/${action}`);
      loadData();
    } catch {
      setError(`Failed to ${action} testimonial`);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Testimonials & Success Stories</h1>
          <p className="text-sm text-slate-600">
            Celebrate successful referrals and build trust across your business network.
          </p>
        </div>
        {isMember && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Write Testimonial
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {showForm && isMember && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Submit a Testimonial</h2>
          <div className="space-y-3">
            <select
              required
              value={forMemberId}
              onChange={(e) => setForMemberId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select Member</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} — {m.businessName} ({m.categoryName})
                </option>
              ))}
            </select>
            <textarea
              required
              rows={3}
              placeholder="Share how this member's service or referral helped your business..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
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
              Submit for Approval
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading testimonials...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No testimonials yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-brand-600">
                  <Award className="h-4 w-4" />
                  <span className="text-sm font-semibold text-slate-900">
                    For: {t.forMemberBusiness} ({t.forMemberName})
                  </span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    t.approvalStatus === 'APPROVED'
                      ? 'bg-emerald-50 text-emerald-700'
                      : t.approvalStatus === 'REJECTED'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {t.approvalStatus}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-700">“{t.content}”</p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>By {t.submittedByName} ({t.submittedByBusiness})</span>
                {isAdmin && t.approvalStatus === 'PENDING' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleModerate(t.id, 'approve')}
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleModerate(t.id, 'reject')}
                      className="inline-flex items-center gap-1 font-semibold text-red-700 hover:underline"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
