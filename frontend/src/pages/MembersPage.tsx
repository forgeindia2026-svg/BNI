import React, { useEffect, useState } from 'react';
import { Building2, Camera, Mail, Pencil, Phone, Plus, Search, X } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { resizeImageToDataUrl } from '../utils/image';
import type { ApiResponse } from '../types/auth';
import type { BusinessCategory, Chapter, Member, MemberStatus } from '../types/organisation';

export function MembersPage() {
  const { user } = useAuth();
  const canOnboard =
    user?.roles.includes('SUPER_ADMIN') || user?.roles.includes('CHAPTER_ADMIN');

  const [members, setMembers] = useState<Member[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('Member@12345');
  const [chapterId, setChapterId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [onboardPhoto, setOnboardPhoto] = useState<string | null>(null);
  const [uploadingMemberId, setUploadingMemberId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editBusinessName, setEditBusinessName] = useState('');
  const [editServiceArea, setEditServiceArea] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<{ src: string; name: string; subtitle?: string } | null>(null);

  const loadDirectory = async (searchTerm = search, catId = filterCategory) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (catId) params.set('categoryId', catId);

      const res = await api.get<ApiResponse<Member[]>>(`/members?${params.toString()}`);
      setMembers(res.data.data);
    } catch {
      setError('Failed to load member directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDirectory();
    api.get<ApiResponse<BusinessCategory[]>>('/categories').then((res) => {
      setCategories(res.data.data);
      if (res.data.data.length > 0) setCategoryId(res.data.data[0].id);
    });
    if (canOnboard) {
      api.get<ApiResponse<Chapter[]>>('/admin/chapters').then((res) => {
        setChapters(res.data.data);
        if (res.data.data.length > 0) setChapterId(res.data.data[0].id);
      });
    }
  }, []);

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const isCustom = categoryId === '__OTHER__';
    try {
      await api.post('/admin/members', {
        fullName,
        email,
        mobile,
        password,
        chapterId,
        categoryId: isCustom ? null : categoryId,
        customCategoryName: isCustom ? customCategoryName : null,
        businessName,
        serviceArea,
        businessDescription,
        profilePhotoUrl: onboardPhoto,
      });
      setFullName('');
      setEmail('');
      setMobile('');
      setCustomCategoryName('');
      setBusinessName('');
      setServiceArea('');
      setBusinessDescription('');
      setOnboardPhoto(null);
      setShowForm(false);
      if (isCustom) {
        const catRes = await api.get<ApiResponse<BusinessCategory[]>>('/categories');
        setCategories(catRes.data.data);
        if (catRes.data.data.length > 0) setCategoryId(catRes.data.data[0].id);
      }
      loadDirectory();
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { message?: string; fieldErrors?: Record<string, string> } } })?.response?.data;
      const details = data?.fieldErrors ? Object.values(data.fieldErrors).join(', ') : '';
      setError(details || data?.message || 'Failed to onboard member');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (m: Member) => {
    setEditingMember(m);
    setEditFullName(m.fullName);
    setEditEmail(m.email);
    setEditMobile(m.mobile || '');
    setEditCategoryId(m.categoryId);
    setEditBusinessName(m.businessName);
    setEditServiceArea(m.serviceArea || '');
    setEditDescription(m.businessDescription || '');
    setError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || savingEdit) return;
    setError(null);
    setSavingEdit(true);
    try {
      await api.put(`/members/${editingMember.id}`, {
        fullName: editFullName,
        email: editEmail,
        mobile: editMobile,
        categoryId: editCategoryId,
        businessName: editBusinessName,
        serviceArea: editServiceArea,
        businessDescription: editDescription,
      });
      setEditingMember(null);
      loadDirectory();
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { message?: string; fieldErrors?: Record<string, string> } } })?.response?.data;
      const details = data?.fieldErrors ? Object.values(data.fieldErrors).join(', ') : '';
      setError(details || data?.message || 'Failed to update member');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleStatusChange = async (memberId: string, status: MemberStatus) => {
    try {
      await api.patch(`/admin/members/${memberId}/status`, { status });
      loadDirectory();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to update member status');
    }
  };

  const handlePhotoUpload = async (memberId: string, file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadingMemberId(memberId);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      await api.patch(`/members/${memberId}/photo`, { profilePhotoUrl: dataUrl });
      loadDirectory();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to upload profile photo');
    } finally {
      setUploadingMemberId(null);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Members & Directory</h1>
          <p className="text-sm text-slate-600">
            Search members by name, business, or category.
          </p>
        </div>
        {canOnboard && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Onboard Member
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {showForm && canOnboard && (
        <form onSubmit={handleOnboard} className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Onboard New Business Member</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Mobile Number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              minLength={8}
              type="password"
              placeholder="Initial Password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              required
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select Chapter</option>
              {chapters.filter((c) => c.status === 'ACTIVE').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select Business Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
              <option value="__OTHER__">+ Other (Add New Category)</option>
            </select>
            {categoryId === '__OTHER__' && (
              <input
                required
                placeholder="Enter New Category Name (e.g. Digital Marketing)"
                value={customCategoryName}
                onChange={(e) => setCustomCategoryName(e.target.value)}
                className="rounded-lg border border-brand-600 px-3 py-2 text-sm ring-1 ring-brand-600/20"
              />
            )}
            <input
              required
              placeholder="Business Name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Service Area (e.g. Chennai)"
              value={serviceArea}
              onChange={(e) => setServiceArea(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Business Description"
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Camera className="h-4 w-4 text-brand-600" />
              <span>{onboardPhoto ? 'Photo Selected ✓' : 'Upload Profile Photo (Optional)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const dataUrl = await resizeImageToDataUrl(file, 256);
                    setOnboardPhoto(dataUrl);
                  }
                }}
              />
            </label>
            <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? 'Onboarding...' : 'Onboard Member'}
            </button>
          </div>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            placeholder="Search by member name, business, or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              loadDirectory(e.target.value, filterCategory);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            loadDirectory(search, e.target.value);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading directory...
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No members found matching your criteria.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m, idx) => {
            const palettes = [
              {
                card: 'border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/40',
                bar: 'from-indigo-600 via-blue-600 to-sky-500',
                avatar: 'from-indigo-600 to-blue-700 text-white',
                pill: 'bg-indigo-100/90 text-indigo-800 ring-indigo-200/80',
                icon: 'text-indigo-500',
                footer: 'border-indigo-100/80 bg-indigo-50/40',
              },
              {
                card: 'border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/40',
                bar: 'from-emerald-600 via-teal-600 to-cyan-500',
                avatar: 'from-emerald-600 to-teal-700 text-white',
                pill: 'bg-emerald-100/90 text-emerald-800 ring-emerald-200/80',
                icon: 'text-emerald-600',
                footer: 'border-emerald-100/80 bg-emerald-50/40',
              },
              {
                card: 'border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40',
                bar: 'from-amber-500 via-orange-500 to-rose-500',
                avatar: 'from-amber-500 to-orange-600 text-white',
                pill: 'bg-amber-100/90 text-amber-900 ring-amber-200/80',
                icon: 'text-amber-600',
                footer: 'border-amber-100/80 bg-amber-50/40',
              },
              {
                card: 'border-violet-200/80 bg-gradient-to-br from-violet-50/70 via-white to-purple-50/40',
                bar: 'from-violet-600 via-purple-600 to-fuchsia-500',
                avatar: 'from-violet-600 to-purple-700 text-white',
                pill: 'bg-violet-100/90 text-violet-800 ring-violet-200/80',
                icon: 'text-violet-600',
                footer: 'border-violet-100/80 bg-violet-50/40',
              },
            ];
            const palette = palettes[idx % palettes.length];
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
                key={m.id}
                className={`flex flex-col overflow-hidden rounded-2xl border shadow-sm transition hover:shadow-md ${palette.card}`}
              >
                {/* Colorful Top Accent Strip */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${palette.bar}`} />

                <div className="flex flex-1 flex-col p-5">
                  {/* Profile Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative shrink-0">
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
                            className="block rounded-xl transition hover:scale-105 focus:outline-none"
                            title="View profile photo"
                          >
                            <img
                              src={m.profilePhotoUrl}
                              alt={m.fullName}
                              className="h-11 w-11 rounded-xl object-cover shadow-sm ring-1 ring-slate-200"
                            />
                          </button>
                        ) : (
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-extrabold shadow-sm ${palette.avatar}`}
                          >
                            {initials}
                          </div>
                        )}
                        {(canOnboard || m.userId === user?.id) && (
                          <label
                            title="Upload / Change Profile Photo"
                            className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white bg-slate-900 text-white shadow-sm transition hover:bg-brand-600"
                          >
                            <Camera className="h-3 w-3" />
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingMemberId === m.id}
                              className="hidden"
                              onChange={(e) => {
                                handlePhotoUpload(m.id, e.target.files?.[0]);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-slate-900">{m.fullName}</h3>
                        {!sameBizAndCat && (
                          <p className="truncate text-xs font-medium capitalize text-slate-500">
                            {m.businessName}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${palette.pill}`}
                    >
                      {m.categoryName}
                    </span>
                  </div>

                  {m.businessDescription && (
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {m.businessDescription}
                    </p>
                  )}

                  {/* Clean Contact Info */}
                  <div className="mt-4 space-y-2 border-t border-slate-200/60 pt-3 text-xs text-slate-600">
                    <div className="flex items-center gap-2.5">
                      <Building2 className={`h-3.5 w-3.5 shrink-0 ${palette.icon}`} />
                      <span className="font-semibold text-slate-800">{m.chapterName}</span>
                    </div>
                    <a
                      href={`mailto:${m.email}`}
                      className="flex items-center gap-2.5 text-slate-700 transition hover:text-brand-600"
                    >
                      <Mail className={`h-3.5 w-3.5 shrink-0 ${palette.icon}`} />
                      <span className="truncate">{m.email}</span>
                    </a>
                    <div className="flex items-center gap-2.5">
                      <Phone className={`h-3.5 w-3.5 shrink-0 ${palette.icon}`} />
                      {m.mobile ? (
                        <a
                          href={`tel:${m.mobile}`}
                          className="font-semibold text-emerald-700 hover:underline"
                        >
                          {m.mobile}
                        </a>
                      ) : (
                        <span className="text-slate-400">Phone not provided</span>
                      )}
                    </div>
                  </div>
                </div>

                {canOnboard ? (
                  <div className={`flex items-center justify-between border-t px-5 py-3 ${palette.footer}`}>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        m.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          m.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      {m.status}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(m)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <select
                        value={m.status}
                        onChange={(e) => handleStatusChange(m.id, e.target.value as MemberStatus)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-slate-400 focus:outline-none"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className={`flex items-center justify-between border-t px-5 py-2.5 text-[11px] ${palette.footer}`}>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Verified Member
                    </span>
                    <span className="font-medium text-slate-500">{m.chapterName}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {editingMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setEditingMember(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Edit Member Details</h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Full Name *</label>
                <input
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Email *</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Mobile</label>
                <input
                  value={editMobile}
                  onChange={(e) => setEditMobile(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Category *</label>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Business Name *</label>
                <input
                  required
                  value={editBusinessName}
                  onChange={(e) => setEditBusinessName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Service Area</label>
                <input
                  value={editServiceArea}
                  onChange={(e) => setEditServiceArea(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Business Description</label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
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
