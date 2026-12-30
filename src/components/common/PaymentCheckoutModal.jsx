import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Lock,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Landmark,
  CheckCircle2,
  Loader2,
  User,
  Phone,
  ReceiptText,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { formatDateTimeIST, formatINR, generateTxnId } from '../../utils/helpers';

const UPI_APPS = [
  { id: 'gpay', label: 'GPay', handle: 'demo@okaxis' },
  { id: 'phonepe', label: 'PhonePe', handle: 'demo@ybl' },
  { id: 'paytm', label: 'Paytm', handle: 'demo@paytm' },
];

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra',
  'Bank of Baroda',
];

/** Clean deterministic demo QR code SVG styled for Indian UPI checkout */
function DemoUpiQr() {
  // 21x21 matrix-like decorative QR with real finder patterns
  const finder = (x, y) => (
    <g key={`f-${x}-${y}`} transform={`translate(${x}, ${y})`}>
      <rect width="7" height="7" rx="1" fill="#0f172a" />
      <rect x="1" y="1" width="5" height="5" rx="0.6" fill="#ffffff" />
      <rect x="2" y="2" width="3" height="3" rx="0.4" fill="#0f766e" />
    </g>
  );

  const dots = [
    [9, 1], [11, 1], [9, 3], [10, 3], [12, 3], [9, 5], [11, 5],
    [1, 9], [3, 9], [5, 9], [7, 9], [9, 9], [11, 9], [13, 9], [15, 9], [17, 9], [19, 9],
    [2, 11], [4, 11], [8, 11], [10, 11], [12, 11], [14, 11], [16, 11], [18, 11],
    [9, 13], [11, 13], [13, 13], [15, 13], [19, 13],
    [10, 15], [12, 15], [14, 15], [16, 15], [18, 15],
    [9, 17], [11, 17], [15, 17], [17, 17], [19, 17],
    [10, 19], [13, 19], [16, 19], [18, 19],
    [12, 7], [10, 7], [13, 4], [15, 8], [17, 10], [14, 12],
    [8, 14], [11, 15], [9, 16], [13, 17], [18, 14], [16, 18],
    [8, 8], [12, 12], [11, 10], [9, 11], [10, 13], [14, 14],
    [15, 11], [13, 10], [17, 12], [19, 11], [12, 16], [14, 18],
  ];

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <svg
        viewBox="0 0 21 21"
        className="h-28 w-28"
        role="img"
        aria-label="Demo UPI QR code"
      >
        <rect width="21" height="21" fill="#ffffff" />
        {finder(0, 0)}
        {finder(14, 0)}
        {finder(0, 14)}
        {dots.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="1" height="1" rx="0.2" fill="#0f172a" />
        ))}
      </svg>
      <span className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-teal-700">
        Scan with any UPI app
      </span>
    </div>
  );
}

export function PaymentCheckoutModal({
  open,
  onClose,
  amount,
  title,
  subtitle,
  requirePatientDetails = false,
  initialPatientName = '',
  initialPhone = '',
  onPaymentSuccess,
  onDone,
}) {
  const [method, setMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('demo@upi');
  const [cardNumber, setCardNumber] = useState('XXXX XXXX XXXX 4242');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('•••');
  const [cardName, setCardName] = useState('MedPulse Demo User');
  const [selectedBank, setSelectedBank] = useState(POPULAR_BANKS[0]);

  const [patientName, setPatientName] = useState(initialPatientName);
  const [phone, setPhone] = useState(initialPhone);

  const [phase, setPhase] = useState('checkout'); // 'checkout' | 'processing' | 'success'
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!open) return;
    setMethod('upi');
    setUpiApp('gpay');
    setUpiId('demo@upi');
    setCardNumber('XXXX XXXX XXXX 4242');
    setCardExpiry('12/29');
    setCardCvv('•••');
    setCardName(initialPatientName || 'MedPulse Demo User');
    setSelectedBank(POPULAR_BANKS[0]);
    setPatientName(initialPatientName || '');
    setPhone(initialPhone || '');
    setPhase('checkout');
    setReceipt(null);
  }, [open, initialPatientName, initialPhone, title, amount]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && phase !== 'processing') {
        if (phase === 'success' && onDone) {
          onDone(receipt);
        } else {
          onClose?.();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, phase, onClose, onDone, receipt]);

  if (!open || typeof document === 'undefined') return null;

  const handleSelectUpiApp = (app) => {
    setUpiApp(app.id);
    setUpiId(app.handle);
  };

  const handlePayNow = () => {
    if (phase !== 'checkout') return;
    setPhase('processing');

    const methodLabel =
      method === 'upi' ? 'UPI' : method === 'card' ? 'Card' : 'NetBanking';
    const paymentDetail =
      method === 'upi'
        ? upiId.trim() || 'demo@upi'
        : method === 'card'
        ? `Card •••• ${cardNumber.replace(/\D/g, '').slice(-4) || '4242'}`
        : selectedBank;

    const finalName = patientName.trim() || 'Demo Patient';
    const cleanedPhone = phone.replace(/\D/g, '');
    const finalPhone = cleanedPhone.length >= 10 ? cleanedPhone.slice(-10) : '98XXXXXXXX';

    setTimeout(() => {
      const txn = {
        transactionId: generateTxnId(),
        paymentMethod: methodLabel,
        paymentDetail,
        paidAt: new Date().toISOString(),
        patientName: finalName,
        phone: finalPhone,
        amount: Number(amount) || 0,
      };
      setReceipt(txn);
      setPhase('success');
      onPaymentSuccess?.(txn);
    }, 1000);
  };

  const handleDoneClick = () => {
    if (onDone) {
      onDone(receipt);
    } else {
      onClose?.();
    }
  };

  const handleCloseAttempt = () => {
    if (phase === 'processing') return;
    if (phase === 'success' && onDone) {
      onDone(receipt);
    } else {
      onClose?.();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${STORE_CONFIG.brandName} Secure Checkout`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] transition-opacity"
        onClick={handleCloseAttempt}
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 animate-fade-in-up">
        {/* Gateway Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-teal-800 via-teal-700 to-slate-800 px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-teal-200" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
                  {STORE_CONFIG.brandName} Secure Checkout
                </span>
              </div>
              <h3 className="mt-1 truncate text-base font-extrabold">{title}</h3>
              {subtitle && (
                <p className="truncate text-xs text-teal-100/90">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCloseAttempt}
              disabled={phase === 'processing'}
              aria-label="Close checkout"
              className="rounded-lg p-1.5 text-teal-100 transition hover:bg-white/15 hover:text-white disabled:opacity-40"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl bg-white/12 px-3.5 py-2.5 ring-1 ring-white/15">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                Payable Amount (INR)
              </p>
              <p className="text-xl font-extrabold tabular-nums">
                {formatINR(amount)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-300/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              Demo Gateway
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          {phase === 'processing' && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700 ring-2 ring-teal-200">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
              <p className="mt-4 text-base font-extrabold text-slate-900">
                Processing {formatINR(amount)}...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Simulating instant confirmation via{' '}
                {method === 'upi' ? 'UPI' : method === 'card' ? 'Card' : 'NetBanking'}. Please wait.
              </p>
            </div>
          )}

          {phase === 'success' && receipt && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-emerald-50/70 p-5 text-center ring-1 ring-emerald-200">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 animate-check-pop">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-emerald-950">
                  Payment Successful!
                </h4>
                <p className="mt-0.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
                  {formatINR(receipt.amount)}
                </p>
                <p className="mt-1 text-xs font-medium text-emerald-800/80">
                  Simulated demo transaction synced to Store Admin Panel
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
                    <ReceiptText className="h-3.5 w-3.5 text-teal-700" />
                    Payment Receipt
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    Paid ({receipt.paymentMethod})
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    {receipt.transactionId}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Date &amp; Time</span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {formatDateTimeIST(receipt.paidAt)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Service / Item</span>
                  <span className="max-w-[60%] text-right font-semibold text-slate-900">
                    {title}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-semibold text-slate-800">
                    {receipt.paymentMethod} ({receipt.paymentDetail})
                  </span>
                </div>
                {receipt.patientName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Patient</span>
                    <span className="font-semibold text-slate-800">
                      {receipt.patientName} • +91 {receipt.phone}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleDoneClick}
                className="w-full rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
              >
                Done
              </button>
            </div>
          )}

          {phase === 'checkout' && (
            <div className="space-y-4">
              {/* Quick Patient Details (for direct Lab Package checkout) */}
              {requirePatientDetails && (
                <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Patient Details
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Patient Name"
                        className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                      />
                    </div>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-medium text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method Tabs */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Choose Payment Method
                </p>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setMethod('upi')}
                    className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-xs font-bold transition ${
                      method === 'upi'
                        ? 'bg-white text-teal-800 shadow-sm ring-1 ring-teal-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Smartphone className="h-3.5 w-3.5" />
                      UPI
                    </span>
                    <span className="text-[9px] font-bold text-emerald-700">
                      Recommended
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('card')}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-xs font-bold transition ${
                      method === 'card'
                        ? 'bg-white text-teal-800 shadow-sm ring-1 ring-teal-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <CreditCard className="h-3.5 w-3.5" />
                      Card
                    </span>
                    <span className="text-[9px] font-medium text-slate-400">
                      Debit / Credit
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('netbanking')}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-xs font-bold transition ${
                      method === 'netbanking'
                        ? 'bg-white text-teal-800 shadow-sm ring-1 ring-teal-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Landmark className="h-3.5 w-3.5" />
                      NetBank
                    </span>
                    <span className="text-[9px] font-medium text-slate-400">
                      Indian Banks
                    </span>
                  </button>
                </div>
              </div>

              {/* Tab Panel: UPI */}
              {method === 'upi' && (
                <div className="rounded-xl border border-teal-100 bg-[#F0FDFA]/50 p-3.5">
                  <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center">
                    <div className="shrink-0 self-center sm:self-start">
                      <DemoUpiQr />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div>
                        <p className="text-[11px] font-bold text-slate-700 mb-1.5">
                          Quick UPI Apps
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {UPI_APPS.map((app) => (
                            <button
                              key={app.id}
                              type="button"
                              onClick={() => handleSelectUpiApp(app)}
                              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                upiApp === app.id
                                  ? 'bg-teal-700 text-white shadow-sm'
                                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50 hover:text-teal-800'
                              }`}
                            >
                              {app.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-slate-700">
                          Or enter UPI ID
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="demo@upi"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Panel: Card */}
              {method === 'card' && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      Card Number (Masked Demo)
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="XXXX XXXX XXXX 4242"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold tracking-wider text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="12/29"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        CVV
                      </label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        maxLength={4}
                        placeholder="•••"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="MedPulse Demo User"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                </div>
              )}

              {/* Tab Panel: NetBanking */}
              {method === 'netbanking' && (
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <p className="text-[11px] font-bold text-slate-700">
                    Select Popular Indian Bank
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition ${
                          selectedBank === bank
                            ? 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 1-Click Demo Pay Button */}
              <button
                type="button"
                onClick={handlePayNow}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-900/20 transition hover:bg-teal-800 active:scale-[0.99]"
              >
                <Lock className="h-4 w-4" />
                Pay {formatINR(amount)} Now (Demo)
              </button>

              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                100% simulated payment — no real card or bank money is charged.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
