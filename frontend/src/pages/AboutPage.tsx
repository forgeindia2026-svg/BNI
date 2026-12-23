import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Lock,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicFooter } from '../components/PublicFooter';
import { PublicNavbar } from '../components/PublicNavbar';

const WHY_CHOOSE_CARDS = [
  {
    title: 'Category Exclusive',
    desc: 'One dedicated seat per business category—zero internal competition.',
    icon: Building2,
    badge: 'bg-rose-50 text-brand-600 ring-rose-200',
  },
  {
    title: 'Trusted Network',
    desc: 'Every member is vetted and onboarded by chapter leadership.',
    icon: Users,
    badge: 'bg-indigo-50 text-indigo-600 ring-indigo-200',
  },
  {
    title: 'Verified Revenue',
    desc: 'Closed business values are verified by admins for full transparency.',
    icon: BadgeCheck,
    badge: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
  },
  {
    title: 'Private Links',
    desc: 'Share tokenized customer enquiry links with explicit consent.',
    icon: Lock,
    badge: 'bg-amber-50 text-amber-600 ring-amber-200',
  },
  {
    title: 'Real-Time Alerts',
    desc: 'Instant in-app notifications when enquiries or conversions arrive.',
    icon: Sparkles,
    badge: 'bg-sky-50 text-sky-600 ring-sky-200',
  },
  {
    title: 'Growth Analytics',
    desc: 'Track referrals given, received, and conversion rates clearly.',
    icon: TrendingUp,
    badge: 'bg-purple-50 text-purple-600 ring-purple-200',
  },
];

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <PublicNavbar />

      <main className="flex-1 px-4 py-12 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <span className="h-px w-6 bg-brand-600" />
              <span>Why Choose Us</span>
            </div>
            <h1 className="mt-3 text-3xl font-black uppercase leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Why Choose <span className="text-brand-600">BNI Sadhum?</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A structured, accountability-driven referral platform where vetted business owners collaborate to generate measurable, verified revenue.
            </p>

            <div className="relative mt-6 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <img
                src="/hero-bni.jpg"
                alt="BNI Sadhum Business Collaboration"
                className="h-48 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                <span className="h-2 w-2 rounded-full bg-brand-600" />
                Structured Referral Network
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-700"
              >
                Join Our Network
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/process"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-100"
              >
                See Our Process
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7 lg:grid-cols-3">
            {WHY_CHOOSE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:border-brand-600/30 hover:shadow-md sm:p-5"
                >
                  <div className={`mx-auto inline-flex rounded-full p-2.5 ring-1 ${card.badge}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-sm font-bold text-slate-900">{card.title}</h2>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
