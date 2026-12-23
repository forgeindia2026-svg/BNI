import { PublicNavbar } from '../components/PublicNavbar';

export function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Terms & Conditions</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Membership on the BNI Business Networking Platform is invitation-based and subject to chapter capacity and category exclusivity policies configured by platform administrators.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Members must provide accurate referral and business conversion information. All closed business conversions require independent verification by an authorised administrator before appearing in verified business reports.
          </p>
        </div>
      </div>
    </div>
  );
}
