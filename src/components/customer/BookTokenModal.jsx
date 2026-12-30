import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Download,
  Printer,
  CalendarClock,
  MessageCircle,
  Stethoscope,
  Smartphone,
  Building2,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { PaymentStatusBadge } from '../common/StatusBadge';
import { PaymentCheckoutModal } from '../common/PaymentCheckoutModal';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import {
  buildWhatsAppUrl,
  downloadTokenCardPng,
  formatINR,
  getSlotOptions,
  handleDemoWhatsAppClick,
  printDocument,
} from '../../utils/helpers';

export function BookTokenModal({ doctor, onClose }) {
  const { createBooking, addToast } = useStore();
  const [shift, setShift] = useState('morning');
  const [slot, setSlot] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [phone, setPhone] = useState('');
  const [complaint, setComplaint] = useState('');
  const [paymentMode, setPaymentMode] = useState('counter'); // 'online' | 'counter'
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    if (!doctor) return;
    const defaultShift = doctor.shifts.includes('morning') ? 'morning' : 'evening';
    setShift(defaultShift);
    const defaultSlots = getSlotOptions(doctor, defaultShift);
    setSlot(defaultSlots[0] || '');
    setPatientName('');
    setPatientAge('');
    setPhone('');
    setComplaint('');
    setPaymentMode('counter');
    setCheckoutOpen(false);
    setPendingBooking(null);
    setError('');
    setConfirmed(null);
  }, [doctor?.id]);

  const slots = useMemo(() => (doctor ? getSlotOptions(doctor, shift) : []), [doctor, shift]);

  useEffect(() => {
    if (slots.length > 0 && !slots.includes(slot)) {
      setSlot(slots[0]);
    }
  }, [slots, slot]);

  if (!doctor) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setError('Please enter the patient name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    const payload = {
      doctor,
      shift,
      slot,
      patientName,
      patientAge,
      phone,
      complaint,
    };

    if (paymentMode === 'online') {
      setPendingBooking(payload);
      setCheckoutOpen(true);
      return;
    }

    const booking = createBooking({
      ...payload,
      paymentInfo: { paymentStatus: 'pay_at_counter' },
    });
    setConfirmed(booking);
  };

  return (
    <Modal
      open={Boolean(doctor)}
      onClose={() => {
        if (!checkoutOpen) onClose?.();
      }}
      title={confirmed ? 'OPD Token Confirmed' : `Book OPD Token`}
      subtitle={
        confirmed
          ? 'Show this token pass at the clinic reception'
          : `${doctor.name} • ${doctor.specialty} (${formatINR(doctor.fee)})`
      }
      maxWidth="max-w-lg"
    >
      {confirmed ? (
        <div className="space-y-4">
          {/* Printable Token Card */}
          <div
            id="printable-token-card"
            className="overflow-hidden rounded-2xl border-2 border-teal-700 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between bg-teal-700 px-5 py-3.5 text-white">
              <div>
                <p className="text-sm font-extrabold">{STORE_CONFIG.brandName}</p>
                <p className="text-[11px] font-medium text-teal-100">OPD Appointment Token Pass</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold tabular-nums">{confirmed.id}</p>
                <p className="text-[10px] text-teal-100">
                  {new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </p>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#F0FDFA] ring-2 ring-teal-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                    Token
                  </span>
                  <span className="text-3xl font-extrabold text-teal-900 tabular-nums">
                    #{confirmed.tokenNumber}
                  </span>
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Confirmed
                    </div>
                    <PaymentStatusBadge
                      status={confirmed.paymentStatus}
                      method={confirmed.paymentMethod}
                      counterLabel="Pay at Clinic"
                    />
                  </div>
                  <p className="text-base font-extrabold text-slate-900">{confirmed.doctorName}</p>
                  <p className="text-xs font-medium text-slate-600">
                    {confirmed.specialty} • {doctor.room}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-teal-800">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {confirmed.shift} • {confirmed.slot}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-slate-200 pt-3.5 text-xs">
                <div>
                  <span className="text-slate-400">Patient</span>
                  <p className="font-bold text-slate-900">
                    {confirmed.patientName}
                    {confirmed.patientAge ? ` (${confirmed.patientAge}y)` : ''}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Mobile</span>
                  <p className="font-bold text-slate-900 tabular-nums">+91 {confirmed.phone}</p>
                </div>
                <div>
                  <span className="text-slate-400">Consultation Fee</span>
                  <p className="font-extrabold text-teal-800 tabular-nums">
                    {formatINR(confirmed.fee)}{' '}
                    {confirmed.paymentStatus === 'paid'
                      ? `• Paid (${confirmed.paymentMethod || 'UPI'})`
                      : '(Pay at Clinic)'}
                  </p>
                  {confirmed.transactionId && (
                    <p className="text-[10px] font-semibold text-emerald-700 tabular-nums">
                      Txn: {confirmed.transactionId}
                    </p>
                  )}
                </div>
                <div>
                  <span className="text-slate-400">Current Live Queue</span>
                  <p className="font-bold text-slate-900 tabular-nums">
                    Running #{doctor.currentToken || 0}
                  </p>
                </div>
              </div>

              <p className="mt-3.5 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                {STORE_CONFIG.addressLine1}, {STORE_CONFIG.city}. Please arrive 10 minutes before
                your slot.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => downloadTokenCardPng(confirmed)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => printDocument('token')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              Print Token
            </button>
            <a
              href={buildWhatsAppUrl(
                `Hi ${STORE_CONFIG.brandName}, OPD Token confirmed! Token #${confirmed.tokenNumber} (${confirmed.id}) for ${confirmed.doctorName}, ${confirmed.shift} (${confirmed.slot}). Patient: ${confirmed.patientName}.`
              )}
              onClick={(e) =>
                handleDemoWhatsAppClick(e, STORE_CONFIG.whatsappNumber, addToast, 'WhatsApp')
              }
              target="_blank"
              rel="noreferrer"
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 sm:col-span-1"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          {/* Dedicated root-level portal so token prints cleanly on 1/1 A4 page */}
          {typeof document !== 'undefined' &&
            createPortal(
              <div id="printable-token">
                <div className="w-[460px] overflow-hidden rounded-2xl border-2 border-teal-700 bg-white">
                  <div className="flex items-center justify-between bg-teal-700 px-6 py-4 text-white">
                    <div>
                      <p className="text-base font-extrabold">{STORE_CONFIG.brandName}</p>
                      <p className="text-[11px] font-medium text-teal-100">
                        OPD Appointment Token Pass
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold tabular-nums">{confirmed.id}</p>
                      <p className="text-[10px] text-teal-100">
                        {new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </p>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#F0FDFA] ring-2 ring-teal-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                          Token
                        </span>
                        <span className="text-3xl font-extrabold text-teal-900 tabular-nums">
                          #{confirmed.tokenNumber}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-extrabold text-slate-900">
                          {confirmed.doctorName}
                        </p>
                        <p className="text-xs font-medium text-slate-600">
                          {confirmed.specialty} • {doctor.room}
                        </p>
                        <p className="text-xs font-bold text-teal-800">
                          {confirmed.shift} • {confirmed.slot}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-slate-200 pt-4 text-xs">
                      <div>
                        <span className="text-slate-400">Patient</span>
                        <p className="font-bold text-slate-900">
                          {confirmed.patientName}
                          {confirmed.patientAge ? ` (${confirmed.patientAge}y)` : ''}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Mobile</span>
                        <p className="font-bold text-slate-900 tabular-nums">
                          +91 {confirmed.phone}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Consultation Fee</span>
                        <p className="font-extrabold text-teal-800 tabular-nums">
                          {formatINR(confirmed.fee)}{' '}
                          {confirmed.paymentStatus === 'paid'
                            ? `• Paid (${confirmed.paymentMethod || 'UPI'})`
                            : '(Pay at Clinic)'}
                        </p>
                        {confirmed.transactionId && (
                          <p className="text-[10px] font-semibold text-emerald-700 tabular-nums">
                            Txn: {confirmed.transactionId}
                          </p>
                        )}
                      </div>
                      <div>
                        <span className="text-slate-400">Live Queue at Booking</span>
                        <p className="font-bold text-slate-900 tabular-nums">
                          Running #{doctor.currentToken || 0}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                      {STORE_CONFIG.addressLine1}, {STORE_CONFIG.city}. Please arrive 10 minutes
                      before your slot.
                    </p>
                  </div>
                </div>
              </div>,
              document.body
            )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Shift Toggle */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Select Shift</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!doctor.shifts.includes('morning')}
                onClick={() => setShift('morning')}
                className={`rounded-xl border p-3 text-left transition ${
                  !doctor.shifts.includes('morning')
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-50'
                    : shift === 'morning'
                    ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">Morning Shift</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
                  {doctor.morningTiming === '—' ? 'No Morning OPD' : doctor.morningTiming}
                </p>
              </button>
              <button
                type="button"
                disabled={!doctor.shifts.includes('evening')}
                onClick={() => setShift('evening')}
                className={`rounded-xl border p-3 text-left transition ${
                  !doctor.shifts.includes('evening')
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-50'
                    : shift === 'evening'
                    ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">Evening Shift</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
                  {doctor.eveningTiming === '—' ? 'No Evening OPD' : doctor.eveningTiming}
                </p>
              </button>
            </div>
          </div>

          {/* Slot Picker */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Preferred Time Slot
            </label>
            <div className="flex flex-wrap gap-2">
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition tabular-nums ${
                    slot === s
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Patient Full Name *
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => {
                  setPatientName(e.target.value);
                  setError('');
                }}
                placeholder="e.g. Rohan Kulkarni"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Age (yrs)</label>
              <input
                type="number"
                min="0"
                max="120"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                placeholder="e.g. 34"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Mobile / WhatsApp Number *
            </label>
            <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
              <span className="border-r border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-500">
                +91
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError('');
                }}
                placeholder="98XXXXXXXX"
                className="w-full px-3 py-2.5 text-sm focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Health Concern (Optional)
            </label>
            <input
              type="text"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="e.g. Fever since 2 days, knee pain, routine checkup"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Payment Mode
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMode('online')}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                  paymentMode === 'online'
                    ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <Smartphone
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    paymentMode === 'online' ? 'text-teal-700' : 'text-slate-400'
                  }`}
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Pay Online Now
                  </p>
                  <p className="text-[10px] font-medium text-teal-700">
                    UPI / Card / NetBanking
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('counter')}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                  paymentMode === 'counter'
                    ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <Building2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    paymentMode === 'counter' ? 'text-teal-700' : 'text-slate-400'
                  }`}
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Pay at Clinic
                  </p>
                  <p className="text-[10px] font-medium text-slate-500">
                    Cash / UPI at reception
                  </p>
                </div>
              </button>
            </div>
          </div>

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                {paymentMode === 'online'
                  ? 'Instant online confirmation'
                  : 'Pay at clinic reception'}
              </p>
              <p className="text-lg font-extrabold text-teal-800 tabular-nums">
                {formatINR(doctor.fee)}
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Stethoscope className="h-4 w-4" />
              {paymentMode === 'online'
                ? `Pay ${formatINR(doctor.fee)} & Book`
                : 'Confirm Token'}
            </button>
          </div>
        </form>
      )}

      <PaymentCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        amount={doctor.fee}
        title={`OPD Token — ${doctor.name}`}
        subtitle={`${doctor.specialty} • ${shift === 'morning' ? 'Morning' : 'Evening'} (${slot})`}
        initialPatientName={patientName}
        initialPhone={phone}
        onPaymentSuccess={(receipt) => {
          if (!pendingBooking) return;
          const booking = createBooking({
            ...pendingBooking,
            paymentInfo: {
              paymentStatus: 'paid',
              paymentMethod: receipt.paymentMethod,
              paymentDetail: receipt.paymentDetail,
              transactionId: receipt.transactionId,
              paidAt: receipt.paidAt,
            },
          });
          setConfirmed(booking);
        }}
        onDone={() => {
          setCheckoutOpen(false);
          setPendingBooking(null);
        }}
      />
    </Modal>
  );
}
