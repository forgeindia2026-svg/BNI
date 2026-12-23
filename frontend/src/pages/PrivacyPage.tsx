import { PublicNavbar } from '../components/PublicNavbar';

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            We respect the privacy of our business members and referred customers. Customer enquiry details submitted through referral links are collected only with explicit consent and shared exclusively with the designated recipient business member and authorised chapter administrators.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            All role, chapter, and region access controls are strictly enforced on the server. Customer contact information is never displayed publicly.
          </p>
        </div>
      </div>
    </div>
  );
}
