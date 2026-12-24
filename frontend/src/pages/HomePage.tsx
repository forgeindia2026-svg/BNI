import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Globe2,
  Link2,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_ORIGIN } from '../services/api';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { PublicFooter } from '../components/PublicFooter';
import { PublicNavbar } from '../components/PublicNavbar';
import type { ApiResponse } from '../types/auth';

interface PublicSiteInfo {
  categories: string[];
  testimonials: {
    id: string;
    submittedByName: string;
    submittedByBusiness: string;
    forMemberName: string;
    forMemberBusiness: string;
    content: string;
  }[];
}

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

const PROCESS_STEPS = [
  {
    num: '1',
    title: 'Discover Partners',
    desc: 'Search your chapter directory by industry.',
    bullets: ['Verified business profiles', 'Category-exclusive seats', 'Instant contact access'],
    tag: 'Chapter Directory',
    icon: Users,
    iconBg: 'bg-rose-500/15 text-rose-400',
  },
  {
    num: '2',
    title: 'Share Referral Link',
    desc: 'Send a secure link to your customer.',
    bullets: ['Unpredictable private token', 'No internal IDs exposed', 'One-click copy & share'],
    tag: 'Secure Link',
    icon: Link2,
    iconBg: 'bg-sky-500/15 text-sky-400',
  },
  {
    num: '3',
    title: 'Capture Enquiry',
    desc: 'Customer submits details with consent.',
    bullets: ['Recipient profile preview', 'Consent-first submission', 'Instant notification'],
    tag: 'Customer Form',
    icon: ShieldCheck,
    iconBg: 'bg-emerald-500/15 text-emerald-400',
  },
  {
    num: '4',
    title: 'Close & Verify',
    desc: 'Track progress and verify closed value.',
    bullets: ['9-stage status pipeline', 'Follow-up reminders', 'Admin verification'],
    tag: 'Verified Deal',
    icon: BadgeCheck,
    iconBg: 'bg-amber-500/15 text-amber-400',
  },
];

export function HomePage() {
  const { user } = useAuth();
  const [siteInfo, setSiteInfo] = useState<PublicSiteInfo>({
    categories: [],
    testimonials: [],
  });
  const [contactSent, setContactSent] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactBusiness, setContactBusiness] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  useEffect(() => {
    axios
      .get<ApiResponse<PublicSiteInfo>>(`${API_ORIGIN}/api/v1/public/site-info`)
      .then((res) => setSiteInfo(res.data.data))
      .catch(() => {});
  }, []);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setContactName('');
    setContactBusiness('');
    setContactPhone('');
  };

  const content = (
    <div className="min-h-screen bg-white text-slate-900">
      {!user && <PublicNavbar />}

      {/* MASS Poster-Inspired Hero Section */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <img
          src="/hero-globe.jpg"
          alt="BNI Sadhum Global Network"
          className="animate-globe-spin absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-100 lg:object-right"
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#09090b_85%)] lg:bg-[radial-gradient(circle_at_75%_50%,transparent_25%,#09090b_75%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/65 via-neutral-950/30 to-neutral-950/85 lg:bg-gradient-to-r lg:from-neutral-950 lg:via-neutral-950/80 lg:to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-24">
          <div className="max-w-xl text-center lg:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-neutral-200 sm:text-sm">
              Proud to Make
            </p>

            <h1 className="mt-1 bg-gradient-to-b from-amber-200 via-amber-400 to-yellow-600 bg-clip-text text-5xl font-black uppercase leading-none tracking-tight text-transparent sm:text-6xl lg:text-7xl">
              HISTORY
            </h1>

            <div className="my-2.5 flex items-center justify-center gap-3 lg:justify-start">
              <span className="h-px w-10 bg-amber-400/60" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-300">
                And Set A
              </span>
              <span className="h-px w-10 bg-amber-400/60" />
            </div>

            <div className="bg-gradient-to-b from-amber-200 via-amber-400 to-yellow-600 bg-clip-text text-4xl font-black uppercase leading-[0.95] tracking-tight text-transparent sm:text-5xl lg:text-6xl">
              WORLD
              <br />
              RECORD
            </div>

            <div className="mt-4 flex flex-col items-center lg:items-start">
              <div className="text-6xl font-black leading-none tracking-tight text-white sm:text-7xl">
                100+
              </div>
              <div className="mt-1 text-lg font-extrabold uppercase tracking-[0.35em] text-amber-400 sm:text-xl">
                Members
              </div>
            </div>

            <p className="mx-auto mt-5 max-w-xl text-sm font-semibold leading-relaxed text-neutral-100 sm:text-base lg:mx-0">
              BNI Sadhum is the first chapter to launch with 100+ members{' '}
              <span className="font-extrabold text-amber-400">in just 33 days!</span>
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700"
              >
                Partner With Us
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={user ? '/dashboard' : '/login'}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:from-amber-300 hover:to-amber-400"
              >
                {user ? 'Open Member Dashboard' : 'Member Portal Login'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pastel 4-Card Feature Highlights Strip */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Link to="/about" className="flex items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50/70 p-4 transition hover:shadow-sm sm:p-5">
            <div>
              <div className="text-xs font-extrabold uppercase text-slate-900">Exclusive Seats</div>
              <div className="mt-1 text-[11px] text-slate-600">1 category per chapter</div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">
                Learn more <ArrowRight className="h-3 w-3" />
              </span>
            </div>
            <div className="hidden rounded-xl bg-brand-600 p-2.5 text-white sm:block">
              <Building2 className="h-5 w-5" />
            </div>
          </Link>

          <Link to="/process" className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 transition hover:shadow-sm sm:p-5">
            <div>
              <div className="text-xs font-extrabold uppercase text-slate-900">Verified Deals</div>
              <div className="mt-1 text-[11px] text-slate-600">Admin-approved revenue</div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                See process <ArrowRight className="h-3 w-3" />
              </span>
            </div>
            <div className="hidden rounded-xl bg-emerald-600 p-2.5 text-white sm:block">
              <BadgeCheck className="h-5 w-5" />
            </div>
          </Link>

          <Link to="/process" className="flex items-center justify-between gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 transition hover:shadow-sm sm:p-5">
            <div>
              <div className="text-xs font-extrabold uppercase text-slate-900">Referral Links</div>
              <div className="mt-1 text-[11px] text-slate-600">Direct customer intake</div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                How it works <ArrowRight className="h-3 w-3" />
              </span>
            </div>
            <div className="hidden rounded-xl bg-amber-500 p-2.5 text-white sm:block">
              <Link2 className="h-5 w-5" />
            </div>
          </Link>

          <Link to="/login" className="flex items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 transition hover:shadow-sm sm:p-5">
            <div>
              <div className="text-xs font-extrabold uppercase text-slate-900">Live Analytics</div>
              <div className="mt-1 text-[11px] text-slate-600">Track growth &amp; quotes</div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-sky-700">
                Member login <ArrowRight className="h-3 w-3" />
              </span>
            </div>
            <div className="hidden rounded-xl bg-sky-600 p-2.5 text-white sm:block">
              <Globe2 className="h-5 w-5" />
            </div>
          </Link>
        </div>
      </section>

      {/* Why Choose BNI Sadhum (Light Corporate Theme) */}
      <section className="border-y border-slate-200 bg-slate-50 px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <span className="h-px w-6 bg-brand-600" />
              <span>Why Choose Us</span>
            </div>
            <h2 className="mt-3 text-3xl font-black uppercase leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Why Choose <span className="text-brand-600">BNI Sadhum?</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A structured, accountability-driven referral platform where vetted business owners collaborate to generate measurable, verified revenue.
            </p>

            <div className="relative mt-6 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <img
                src="/hero-bni.jpg"
                alt="BNI Sadhum Business Collaboration"
                className="h-44 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                <span className="h-2 w-2 rounded-full bg-brand-600" />
                Structured Referral Network
              </div>
            </div>

            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-700"
            >
              Join Our Network
              <ArrowRight className="h-4 w-4" />
            </Link>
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
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Admin-Added Business Categories (Live from Database) */}
      {siteInfo.categories.length > 0 && (
        <section id="categories" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Our Network
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Business Categories
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
              Active business verticals represented in BNI Sadhum.
            </p>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-3">
            {[...siteInfo.categories]
              .sort((a, b) => {
                const aIsIt = a.trim().toUpperCase() === 'IT';
                const bIsIt = b.trim().toUpperCase() === 'IT';
                if (aIsIt && !bIsIt) return -1;
                if (!aIsIt && bIsIt) return 1;
                return a.localeCompare(b);
              })
              .map((cat, idx) => (
                <div
                  key={cat}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold capitalize text-slate-800 shadow-2xs sm:text-sm"
                >
                  <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-brand-50 px-1 text-[11px] font-bold text-brand-700">
                    {idx + 1}
                  </span>
                  <span className="truncate">{cat}</span>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Our Referral Process — 4 Simple Steps (Dark Navy Theme) */}
      <section className="bg-[#0a0f1d] px-4 py-14 text-white sm:px-6 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Our Referral Process
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
              Verified Business Referrals in{' '}
              <span className="text-brand-500">4 Simple Steps</span>
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-xs text-slate-400 sm:text-sm">
              From finding a trusted chapter partner to verifying closed business value.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="flex flex-col items-center">
                  <div className="mb-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-extrabold text-white shadow-[0_0_20px_rgba(207,32,48,0.6)] sm:mb-3 sm:h-8 sm:w-8">
                    {step.num}
                  </div>
                  <div className="flex w-full flex-1 flex-col justify-between rounded-2xl border border-white/10 bg-[#111827] p-3.5 shadow-xl sm:p-5">
                    <div>
                      <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${step.iconBg}`}>
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <h3 className="mt-3 text-center text-xs font-bold text-white sm:mt-4 sm:text-base">{step.title}</h3>
                      <p className="mt-1 text-center text-[11px] leading-snug text-slate-400 sm:text-xs">{step.desc}</p>
                      <ul className="mt-3 space-y-1.5 border-t border-white/5 pt-3 text-[11px] text-slate-300 sm:mt-4 sm:space-y-2 sm:pt-4 sm:text-xs">
                        {step.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-1.5 sm:items-center sm:gap-2">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400 sm:mt-0 sm:h-3.5 sm:w-3.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-3 flex justify-center sm:mt-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-slate-300 sm:px-3 sm:py-1 sm:text-[11px]">
                        <Clock className="h-2.5 w-2.5 text-amber-400 sm:h-3 sm:w-3" />
                        {step.tag}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Approved Testimonials */}
      {siteInfo.testimonials.length > 0 && (
        <section className="border-b border-slate-200 bg-white px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Member Success Stories
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {siteInfo.testimonials.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 shadow-sm">
                  <div className="flex items-center gap-2 text-brand-600">
                    <Award className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase">{t.forMemberBusiness}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">“{t.content}”</p>
                  <div className="mt-4 text-xs font-medium text-slate-500">
                    — {t.submittedByName}, {t.submittedByBusiness}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact / Membership Inquiry */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 p-7 text-slate-900 shadow-sm lg:grid-cols-2 lg:gap-10 lg:p-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Get In Touch
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Interested in Joining BNI Sadhum?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Leave your business details and our chapter membership team will connect with you to discuss category availability.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-600">
              <Mail className="h-4 w-4 text-brand-600" />
              <span>Already a member?</span>
              <Link to="/login" className="font-semibold text-brand-600 underline hover:text-brand-700">
                Sign in to Portal →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
            {contactSent ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">Thank You!</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Your membership inquiry has been noted. Our chapter team will reach out shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInquiry} className="space-y-4">
                <input
                  required
                  placeholder="Your Full Name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  placeholder="Business Name & Category"
                  value={contactBusiness}
                  onChange={(e) => setContactBusiness(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  placeholder="Mobile Number"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
                >
                  <Send className="h-4 w-4" />
                  Request Chapter Callback
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );

  return user ? <AppLayout noPadding>{content}</AppLayout> : content;
}
