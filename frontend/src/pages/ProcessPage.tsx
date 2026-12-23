import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  Link2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicFooter } from '../components/PublicFooter';
import { PublicNavbar } from '../components/PublicNavbar';

const PROCESS_STEPS = [
  {
    num: '1',
    title: 'Discover Partners',
    desc: 'Search your chapter directory by industry.',
    bullets: ['Verified business profiles', 'Category-exclusive seats', 'Instant contact access'],
    tag: 'Chapter Directory',
    icon: Users,
    iconBg: 'bg-rose-50 text-brand-600',
  },
  {
    num: '2',
    title: 'Share Referral Link',
    desc: 'Send a secure link to your customer.',
    bullets: ['Unpredictable private token', 'No internal IDs exposed', 'One-click copy & share'],
    tag: 'Secure Link',
    icon: Link2,
    iconBg: 'bg-sky-50 text-sky-600',
  },
  {
    num: '3',
    title: 'Capture Enquiry',
    desc: 'Customer submits details with consent.',
    bullets: ['Recipient profile preview', 'Consent-first submission', 'Instant notification'],
    tag: 'Customer Form',
    icon: ShieldCheck,
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    num: '4',
    title: 'Close & Verify',
    desc: 'Track progress and verify closed value.',
    bullets: ['9-stage status pipeline', 'Follow-up reminders', 'Admin verification'],
    tag: 'Verified Deal',
    icon: BadgeCheck,
    iconBg: 'bg-amber-50 text-amber-600',
  },
];

export function ProcessPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <PublicNavbar />

      <main className="flex-1 px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-600/20 bg-brand-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-700">
              Our Referral Process
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-4xl">
              Verified Business Referrals in{' '}
              <span className="text-brand-600">4 Simple Steps</span>
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-xs text-slate-600 sm:text-sm">
              From finding a trusted chapter partner to verifying closed business value.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="flex flex-col items-center">
                  <div className="mb-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-extrabold text-white shadow-sm sm:mb-3 sm:h-8 sm:w-8">
                    {step.num}
                  </div>
                  <div className="flex w-full flex-1 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-5">
                    <div>
                      <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${step.iconBg}`}>
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <h2 className="mt-3 text-center text-xs font-bold text-slate-900 sm:mt-4 sm:text-base">{step.title}</h2>
                      <p className="mt-1 text-center text-[11px] leading-snug text-slate-600 sm:text-xs">{step.desc}</p>
                      <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-700 sm:mt-4 sm:space-y-2 sm:pt-4 sm:text-xs">
                        {step.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-1.5 sm:items-center sm:gap-2">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 sm:mt-0 sm:h-3.5 sm:w-3.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-3 flex justify-center sm:mt-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 sm:px-3 sm:py-1 sm:text-[11px]">
                        <Clock className="h-2.5 w-2.5 text-brand-600 sm:h-3 sm:w-3" />
                        {step.tag}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Ready to Grow Your Business?</h3>
              <p className="mt-1 text-xs text-slate-600">
                Sign in to your member workspace or submit a membership inquiry today.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-brand-700"
              >
                Partner With Us <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-100"
              >
                Member Login
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
