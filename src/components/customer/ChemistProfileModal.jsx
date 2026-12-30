import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  MessageCircle,
  ShieldCheck,
  Award,
  GraduationCap,
  Languages,
  MapPin,
  Clock,
  Calendar,
  Send,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { StaffDutyBadge } from '../common/StatusBadge';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl, handleDemoWhatsAppClick, isMaskedDemoPhone } from '../../utils/helpers';

export function ChemistProfileModal({ chemist, onClose }) {
  const { createInquiry, addToast } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    setCustomerName('');
    setPhone('');
    setMessage('');
    setError('');
    setTicket(null);
  }, [chemist?.id]);

  if (!chemist) return null;

  const displayPhone = chemist.phone || STORE_CONFIG.phoneDisplay;
  const phoneDigits = displayPhone.replace(/[^\d+]/g, '');
  const telHref = phoneDigits.startsWith('+') ? `tel:${phoneDigits}` : `tel:+91${phoneDigits}`;
  const waTarget = chemist.whatsapp || chemist.phone || STORE_CONFIG.whatsappNumber;
  const waUrl = buildWhatsAppUrl(
    `Hi ${chemist.name}, I have a medicine query at ${STORE_CONFIG.brandName}.`,
    waTarget
  );

  const handleCallClick = (e) => {
    if (isMaskedDemoPhone(displayPhone)) {
      e.preventDefault();
      addToast(`Demo Mode: ${chemist.name} Direct Helpline ${displayPhone}`, 'info');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!message.trim()) {
      setError(`Please enter your question or medicine name for ${chemist.name}.`);
      return;
    }
    const created = createInquiry({
      customerName,
      phone,
      query: message,
      source: 'direct_chemist',
      assignedChemist: chemist.name,
    });
    setTicket(created);
    setCustomerName('');
    setPhone('');
    setMessage('');
    setError('');
  };

  const languages = Array.isArray(chemist.languages) ? chemist.languages : [];
  const specializations = Array.isArray(chemist.specializations) ? chemist.specializations : [];

  return (
    <Modal
      open={Boolean(chemist)}
      onClose={onClose}
      title="Chemist & Staff Profile"
      subtitle={chemist.counter || `${STORE_CONFIG.brandName} Counter`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Header Profile Card */}
        <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-[#F0FDFA] to-white p-4 ring-1 ring-teal-200/80 sm:flex-row sm:items-start">
          <div
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${chemist.accent} text-xl font-extrabold text-white shadow-sm`}
          >
            {chemist.initials}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="text-xl font-extrabold tracking-tight text-slate-900 leading-tight">
                  {chemist.name}
                </h4>
                <p className="text-sm font-semibold text-teal-800">{chemist.role}</p>
              </div>
              <StaffDutyBadge status={chemist.status} />
            </div>

            {/* Counter + Qualification + Reg + Exp Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {chemist.counter && (
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-bold text-slate-700 ring-1 ring-slate-200">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" />
                  {chemist.counter}
                </span>
              )}
              {chemist.qualification && (
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-bold text-slate-700 ring-1 ring-slate-200">
                  <GraduationCap className="h-3.5 w-3.5 text-teal-600" />
                  {chemist.qualification}
                </span>
              )}
              {chemist.regNo && (
                <span className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-2.5 py-1 font-bold text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  Reg: {chemist.regNo}
                </span>
              )}
              {Number(chemist.experience) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-semibold text-slate-600 ring-1 ring-slate-200">
                  <Award className="h-3.5 w-3.5 text-amber-500" />
                  {chemist.experience} yrs exp
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bio / Verification Note */}
        {chemist.bio && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs leading-relaxed text-emerald-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <p>{chemist.bio}</p>
          </div>
        )}

        {/* Info Grid: Languages, Specializations, Schedule */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Languages & Schedule */}
          <div className="space-y-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Languages className="h-3.5 w-3.5 text-teal-600" />
                Languages Spoken
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {languages.length > 0 ? (
                  languages.map((lang) => (
                    <span
                      key={lang}
                      className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
                    >
                      {lang}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">Hindi, English</span>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200/70 pt-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                Today&apos;s Shift
              </p>
              <p className="mt-1 text-xs font-bold text-slate-800">
                {chemist.shiftLabel}: {chemist.shiftTiming}
              </p>
            </div>

            <div className="border-t border-slate-200/70 pt-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-teal-600" />
                Weekly Schedule
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {chemist.weeklySchedule || `Mon–Sat: ${chemist.shiftTiming}`}
              </p>
            </div>
          </div>

          {/* Specializations */}
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              Specialization &amp; Focus Areas
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {specializations.length > 0 ? (
                specializations.map((spec) => (
                  <span
                    key={spec}
                    className="rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-900 ring-1 ring-teal-200/80"
                  >
                    {spec}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">General Pharmacy Assistance</span>
              )}
            </div>

            {/* Direct Contact Buttons */}
            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-200/70 pt-4">
              <a
                href={telHref}
                onClick={handleCallClick}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
              >
                <PhoneCall className="h-4 w-4" />
                Call Now ({displayPhone})
              </a>
              <a
                href={waUrl}
                onClick={(e) =>
                  handleDemoWhatsAppClick(e, waTarget, addToast, `${chemist.name} WhatsApp`)
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {chemist.name.split(' ')[0]}
              </a>
            </div>
          </div>
        </div>

        {/* Direct Message Inline Form */}
        <div className="rounded-2xl border border-teal-200 bg-white p-4 shadow-sm">
          <h5 className="text-sm font-extrabold text-slate-900">
            Message {chemist.name}
          </h5>
          <p className="mt-0.5 text-xs text-slate-500">
            Send a direct medicine question — logs live to Store Admin assigned to {chemist.name}.
          </p>

          {ticket ? (
            <div className="mt-3 flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              <p className="text-sm font-extrabold text-slate-900">
                Ticket {ticket.id} assigned to {chemist.name}!
              </p>
              <p className="text-xs text-slate-600">
                Watch for the live reply in <strong>Ask Pharmacist → Ticket Tracker</strong> or
                switch to <strong>Store Admin → Inquiries</strong> to reply now.
              </p>
              <button
                type="button"
                onClick={() => setTicket(null)}
                className="mt-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-3 space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setError('');
                  }}
                  placeholder="Your Name *"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError('');
                  }}
                  placeholder="Mobile Number * (10 digits)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setError('');
                }}
                placeholder={`Ask ${chemist.name} about medicine stock, dosage timing, or generic alternative...`}
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Direct Message
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}
