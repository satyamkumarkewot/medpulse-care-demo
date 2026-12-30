import React from 'react';
import {
  Activity,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  LayoutDashboard,
  Lock,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl, handleDemoWhatsAppClick, isMaskedDemoPhone } from '../../utils/helpers';

export function Footer() {
  const { isAdminAuthenticated, openAdminPortal, resetDemoData, addToast } = useStore();

  const handlePhoneClick = (e) => {
    if (isMaskedDemoPhone(STORE_CONFIG.phoneDisplay)) {
      e.preventDefault();
      addToast(`Demo Mode: Store Helpline ${STORE_CONFIG.phoneDisplay}`, 'info');
    }
  };

  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 md:pb-16 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-base font-extrabold text-white">{STORE_CONFIG.brandName}</p>
                <p className="text-[11px] text-teal-300">Est. {STORE_CONFIG.establishedYear}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              {STORE_CONFIG.tagline}. Serving families with genuine medicines, generic options,
              and specialist OPD consultations.
            </p>
            <p className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              DL: {STORE_CONFIG.drugLicense}
            </p>
          </div>

          {/* Contact */}
          <div className="space-y-2.5 text-xs">
            <h4 className="text-sm font-bold text-white">Contact &amp; Location</h4>
            <p className="flex items-start gap-2 text-slate-400">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <span>
                {STORE_CONFIG.addressLine1}, {STORE_CONFIG.addressLine2}
              </span>
            </p>
            <a
              href={`tel:${STORE_CONFIG.phoneHref}`}
              onClick={handlePhoneClick}
              className="flex items-center gap-2 text-slate-300 hover:text-white"
            >
              <Phone className="h-4 w-4 text-teal-400" />
              {STORE_CONFIG.phoneDisplay}
            </a>
            <a
              href={`mailto:${STORE_CONFIG.email}`}
              className="flex items-center gap-2 text-slate-300 hover:text-white"
            >
              <Mail className="h-4 w-4 text-teal-400" />
              {STORE_CONFIG.email}
            </a>
            <a
              href={buildWhatsAppUrl(`Hi ${STORE_CONFIG.brandName}, I have a quick question.`)}
              onClick={(e) =>
                handleDemoWhatsAppClick(e, STORE_CONFIG.whatsappNumber, addToast, 'WhatsApp')
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 px-3 py-1.5 font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-600/30"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Hours */}
          <div className="space-y-2.5 text-xs">
            <h4 className="text-sm font-bold text-white">Store &amp; OPD Hours</h4>
            <div className="flex items-start gap-2 text-slate-400">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <div className="space-y-1">
                <p>
                  <strong className="text-slate-200">Morning:</strong>{' '}
                  {STORE_CONFIG.workingHours.morning.label}
                </p>
                <p>
                  <strong className="text-slate-200">Evening:</strong>{' '}
                  {STORE_CONFIG.workingHours.evening.label}
                </p>
                <p>
                  <strong className="text-slate-200">Sunday:</strong>{' '}
                  {STORE_CONFIG.workingHours.sundayLabel}
                </p>
                <p className="text-amber-300/90 pt-1">
                  {STORE_CONFIG.workingHours.pharmacyContinuousNote}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Demo Box */}
          <div className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
              {STORE_CONFIG.demo.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Explore live medicine stock updates, doctor OPD schedules, and instant GST billing
              from both Customer and Store Owner views.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  openAdminPortal();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-teal-500"
              >
                {isAdminAuthenticated ? (
                  <>
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Open Admin Dashboard
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Admin Login
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-700/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-center text-[11px] text-slate-500 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {STORE_CONFIG.brandName}. Registered Pharmacist:{' '}
            {STORE_CONFIG.pharmacistName}
          </p>
          <p className="sm:text-right">
            Interactive prototype — all data stays locally in your browser. Fictional details shown
            for demo purposes.
          </p>
        </div>
      </div>
    </footer>
  );
}
