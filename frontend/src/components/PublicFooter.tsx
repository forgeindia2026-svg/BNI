import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PublicFooter() {
  return (
    <footer className="border-t-2 border-brand-600 bg-[#0B1120] text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-extrabold text-white">
                BNI
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight text-white">BNI SADHUM</div>
                <div className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
                  Business Network
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-neutral-400">
              Empowering business owners to grow through structured, category-exclusive referrals and verified business results.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Explore</h4>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li><Link to="/about" className="transition hover:text-white">Why BNI Sadhum</Link></li>
              <li><Link to="/process" className="transition hover:text-white">Our Process</Link></li>
              <li><Link to="/contact" className="transition hover:text-white">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li><Link to="/login" className="font-semibold text-amber-400 transition hover:text-amber-300">Member Login</Link></li>
              <li><Link to="/privacy" className="transition hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="transition hover:text-white">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Membership</h4>
            <p className="mt-3 text-xs leading-relaxed text-neutral-400">
              Ready to connect with vetted business leaders in your chapter?
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              Access Member Portal
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-neutral-500 sm:flex-row sm:text-left">
          <div>© {new Date().getFullYear()} Forge India Connect Pvt. Ltd. All rights reserved.</div>
          <div>Structured Business Networking &amp; Referral Platform</div>
        </div>
      </div>
    </footer>
  );
}
