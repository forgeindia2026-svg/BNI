import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { Chapter, ChapterStatus } from '../types/organisation';

export function ChaptersPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.roles.includes('SUPER_ADMIN') ?? false;
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(100);
  const [exclusivity, setExclusivity] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const chapRes = await api.get<ApiResponse<Chapter[]>>('/admin/chapters');
      setChapters(chapRes.data.data);
    } catch {
      setError('Failed to load chapters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/admin/chapters', {
        name,
        capacity: Number(capacity),
        categoryExclusivityEnabled: exclusivity,
      });
      setName('');
      setCapacity(100);
      setExclusivity(true);
      setShowForm(false);
      loadData();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to create chapter');
    }
  };

  const handleStatusChange = async (id: string, status: ChapterStatus) => {
    try {
      await api.patch(`/admin/chapters/${id}/status`, { status });
      loadData();
    } catch {
      setError('Failed to update chapter status');
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Chapters</h1>
          <p className="text-sm text-slate-600">
            Configure chapters, member capacity (default 100), and category exclusivity.
          </p>
        </div>
        {isSuperAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            New Chapter
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {showForm && isSuperAdmin && (
        <form onSubmit={handleCreate} className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Create Chapter</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Chapter Name (e.g. BNI Sadhum)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Capacity"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={exclusivity}
                onChange={(e) => setExclusivity(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600"
              />
              Category Exclusivity Enabled
            </label>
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
              Save Chapter
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Chapter</th>
              <th className="px-5 py-3">Capacity</th>
              <th className="px-5 py-3">Exclusivity</th>
              <th className="px-5 py-3">Status</th>
              {isSuperAdmin && <th className="px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-6 text-center text-slate-500">Loading chapters...</td>
              </tr>
            ) : chapters.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-6 text-center text-slate-500">No chapters found.</td>
              </tr>
            ) : (
              chapters.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-5 py-3 text-slate-700">{c.capacity}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-medium text-slate-700">
                      {c.categoryExclusivityEnabled ? 'Exclusive (1/cat)' : 'Shared'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        c.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  {isSuperAdmin && (
                    <td className="px-5 py-3 text-right">
                      <select
                        value={c.status}
                        onChange={(e) => handleStatusChange(c.id, e.target.value as ChapterStatus)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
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
