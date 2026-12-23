import React, { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicFooter } from '../components/PublicFooter';
import { PublicNavbar } from '../components/PublicNavbar';

export function ContactPage() {
  const [contactSent, setContactSent] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactBusiness, setContactBusiness] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setContactName('');
    setContactBusiness('');
    setContactPhone('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <PublicNavbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid w-full gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 p-7 shadow-sm lg:grid-cols-2 lg:gap-10 lg:p-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Get In Touch
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Interested in Joining BNI Sadhum?
            </h1>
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
                <h2 className="mt-3 text-lg font-bold text-slate-900">Thank You!</h2>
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
      </main>

      <PublicFooter />
    </div>
  );
}
