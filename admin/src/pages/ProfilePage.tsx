import React, { useEffect, useState } from 'react';
import { Building2, Camera, CheckCircle2, Globe, Mail, MapPin, Phone, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { Member } from '../types/organisation';
import { resizeImageToDataUrl } from '../utils/image';

export function ProfilePage() {
  const { user } = useAuth();
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Editable business fields
  const [businessName, setBusinessName] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');

  const loadMyProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<Member[]>>('/members');
      const mine = res.data.data.find((m) => m.userId === user?.id) || null;
      setMember(mine);
      if (mine) {
        setBusinessName(mine.businessName || '');
        setServiceArea(mine.serviceArea || '');
        setWebsite(mine.website || '');
        setAddress(mine.address || '');
        setBusinessDescription(mine.businessDescription || '');
      }
    } catch {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyProfile();
  }, [user?.id]);

  const handlePhotoChange = async (file: File | undefined) => {
    if (!file || !member) return;
    setError(null);
    setSuccess(null);
    setUploadingPhoto(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      const res = await api.patch<ApiResponse<Member>>(`/members/${member.id}/photo`, {
        profilePhotoUrl: dataUrl,
      });
      setMember(res.data.data);
      setSuccess('Profile photo updated!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!member) return;
    setError(null);
    setSuccess(null);
    setUploadingPhoto(true);
    try {
      const res = await api.patch<ApiResponse<Member>>(`/members/${member.id}/photo`, {
        profilePhotoUrl: null,
      });
      setMember(res.data.data);
      setSuccess('Profile photo removed.');
    } catch {
      setError('Failed to remove photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const res = await api.put<ApiResponse<Member>>(`/members/${member.id}`, {
        businessName,
        serviceArea: serviceArea || null,
        website: website || null,
        address: address || null,
        businessDescription: businessDescription || null,
      });
      setMember(res.data.data);
      setSuccess('Business profile updated successfully!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to update business profile');
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-600">
          View your account details, upload your profile photo, and update your business profile.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {success}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading profile...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Identity & Photo Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-20 bg-gradient-to-r from-[#0a0f1d] via-[#132238] to-[#1e3a5f]" />
            <div className="px-6 pb-6">
              <div className="-mt-12 flex items-end justify-between">
                <div className="relative">
                  {member?.profilePhotoUrl ? (
                    <button
                      type="button"
                      onClick={() => setZoomPhoto(true)}
                      className="block rounded-2xl transition hover:scale-[1.02] focus:outline-none"
                      title="Click to enlarge photo"
                    >
                      <img
                        src={member.profilePhotoUrl}
                        alt={user?.fullName}
                        className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-md"
                      />
                    </button>
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#0a0f1d] to-[#1e3a5f] text-2xl font-extrabold text-amber-400 shadow-md">
                      {initials}
                    </div>
                  )}
                  {member && (
                    <label
                      title="Upload Profile Photo"
                      className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow-md transition hover:bg-brand-700"
                    >
                      <Camera className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingPhoto}
                        className="hidden"
                        onChange={(e) => {
                          handlePhotoChange(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                  {user?.status || 'ACTIVE'}
                </span>
              </div>

              <div className="mt-4">
                <h2 className="text-xl font-extrabold text-slate-900">{user?.fullName}</h2>
                <div className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-brand-700">
                  {user?.roles.join(' • ').replace(/_/g, ' ')}
                </div>
              </div>

              {member && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800">
                    <Camera className="h-3.5 w-3.5" />
                    {uploadingPhoto ? 'Uploading...' : 'Change Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingPhoto}
                      className="hidden"
                      onChange={(e) => {
                        handlePhotoChange(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {member.profilePhotoUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={uploadingPhoto}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              )}

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>{user?.email}</span>
                </div>
                {user?.mobile && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span>{user.mobile}</span>
                  </div>
                )}
                {member && (
                  <>
                    <div className="flex items-center gap-2.5">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      <span className="font-semibold text-slate-800">{member.chapterName}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-slate-400" />
                      <span className="capitalize">{member.categoryName}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right: Business Profile Form */}
          <div className="lg:col-span-2">
            {member ? (
              <form
                onSubmit={handleSaveBusiness}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">Business Profile Details</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Keep your business information up to date for fellow chapter members.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Business Name *
                    </label>
                    <input
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Service Area
                    </label>
                    <input
                      placeholder="e.g. Tamil Nadu / Pan India"
                      value={serviceArea}
                      onChange={(e) => setServiceArea(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <Globe className="h-3.5 w-3.5 text-slate-400" />
                      Website
                    </label>
                    <input
                      placeholder="https://yourbusiness.com"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      Office Address
                    </label>
                    <input
                      placeholder="Business address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Business Description / Services Offered
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Describe your products or services so chapter members know who to refer to you..."
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">Administrator Account</h3>
                <p className="mt-1 text-sm text-slate-600">
                  You are signed in with an administrative role. You can upload or update any member&apos;s profile photo directly from the <span className="font-semibold">Members &amp; Directory</span> page.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {zoomPhoto && member?.profilePhotoUrl && (
        <PhotoLightbox
          src={member.profilePhotoUrl}
          name={user?.fullName || 'Member'}
          subtitle={`${member.businessName} · ${member.categoryName}`}
          onClose={() => setZoomPhoto(false)}
        />
      )}
    </AppLayout>
  );
}
