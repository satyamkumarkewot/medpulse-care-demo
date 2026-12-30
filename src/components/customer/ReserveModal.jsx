import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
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
  formatINR,
  formatShortTime,
  handleDemoWhatsAppClick,
} from '../../utils/helpers';

export function ReserveModal({ medicine, onClose }) {
  const { createReservation, addToast } = useStore();
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMode, setPaymentMode] = useState('counter'); // 'online' | 'counter'
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingRes, setPendingRes] = useState(null);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  useEffect(() => {
    setQty(1);
    setCustomerName('');
    setPhone('');
    setPaymentMode('counter');
    setCheckoutOpen(false);
    setPendingRes(null);
    setError('');
    setCreated(null);
  }, [medicine?.id]);

  if (!medicine) return null;

  const maxQty = Math.max(1, Math.min(medicine.stockQty || 1, 10));
  const holdHours = STORE_CONFIG.demo.holdDurationHours || 2;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your name for the pickup hold.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    const payload = {
      medicine,
      qty,
      customerName,
      phone,
    };

    if (paymentMode === 'online') {
      setPendingRes(payload);
      setCheckoutOpen(true);
      return;
    }

    const reservation = createReservation({
      ...payload,
      paymentInfo: { paymentStatus: 'pay_at_counter' },
    });
    setCreated(reservation);
  };

  return (
    <Modal
      open={Boolean(medicine)}
      onClose={() => {
        if (!checkoutOpen) onClose?.();
      }}
      title={created ? 'Pickup Token Generated!' : 'Reserve for Store Pickup'}
      subtitle={
        created
          ? `Held safely at counter for ${holdHours} hours`
          : `${medicine.name} • ${medicine.packSize}`
      }
      maxWidth="max-w-md"
    >
      {created ? (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-dashed border-teal-300 bg-[#F0FDFA] p-5 text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              2-Hour Hold Token
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
              {created.id}
            </p>
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
              <Clock className="h-3.5 w-3.5" />
              Valid until {formatShortTime(created.expiresAt)} today
            </p>
          </div>

          <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200/80">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Medicine</span>
              <span className="font-semibold text-slate-900 text-right">{created.medicineName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Quantity</span>
              <span className="font-semibold text-slate-900 tabular-nums">{created.qty} pack(s)</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Payment</span>
              <div className="flex items-center gap-2">
                <PaymentStatusBadge
                  status={created.paymentStatus}
                  method={created.paymentMethod}
                  counterLabel="Pay at Counter"
                />
                <span className="font-extrabold text-teal-800 tabular-nums">
                  {formatINR(created.totalPrice)}
                </span>
              </div>
            </div>
            {created.transactionId && (
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {created.transactionId}
                </span>
              </div>
            )}
            <div className="flex items-start gap-1.5 border-t border-slate-200 pt-2 text-xs text-slate-600">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
              <span>
                {STORE_CONFIG.brandName} — {STORE_CONFIG.addressLine1}, {STORE_CONFIG.city}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppUrl(
                `Hi ${STORE_CONFIG.brandName}, I reserved ${created.qty}x ${created.medicineName} (Token: ${created.id}). Name: ${created.customerName}.`
              )}
              onClick={(e) =>
                handleDemoWhatsAppClick(e, STORE_CONFIG.whatsappNumber, addToast, 'WhatsApp')
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Store
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-teal-50/70 p-3.5 ring-1 ring-teal-100">
            <div>
              <p className="text-xs font-semibold text-teal-800">{medicine.salt}</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Available now: <strong className="tabular-nums">{medicine.stockQty}</strong> pack(s)
              </p>
            </div>
            <p className="text-lg font-extrabold text-slate-900 tabular-nums">
              {formatINR(medicine.mrp)}
            </p>
          </div>

          {/* Quantity selector */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Quantity to Reserve</label>
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm transition hover:bg-teal-50"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm transition hover:bg-teal-50"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Your Full Name *</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Rahul Deshpande"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Mobile / WhatsApp Number *
            </label>
            <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
              <span className="bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-500 border-r border-slate-200">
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

          {medicine.rxRequired && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 ring-1 ring-rose-200">
              <strong>Rx Note:</strong> Please carry or show your doctor&apos;s prescription photo
              at the counter during pickup.
            </p>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Payment Mode
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMode('online')}
                className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition ${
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
                    UPI / Card / NetBank
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('counter')}
                className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition ${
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
                    Pay at Counter
                  </p>
                  <p className="text-[10px] font-medium text-slate-500">
                    Pay on pickup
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
                  ? 'Prepaid pickup hold'
                  : 'Pay at store pickup'}
              </p>
              <p className="text-lg font-extrabold text-teal-800 tabular-nums">
                {formatINR(medicine.mrp * qty)}
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
            >
              <ShoppingBag className="h-4 w-4" />
              {paymentMode === 'online'
                ? `Pay ${formatINR(medicine.mrp * qty)}`
                : `Hold for ${holdHours} Hours`}
            </button>
          </div>
        </form>
      )}

      <PaymentCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        amount={Number((medicine.mrp * qty).toFixed(2))}
        title={`${medicine.name} × ${qty}`}
        subtitle={`2-Hour Store Pickup Hold • ${medicine.packSize}`}
        initialPatientName={customerName}
        initialPhone={phone}
        onPaymentSuccess={(receipt) => {
          if (!pendingRes) return;
          const reservation = createReservation({
            ...pendingRes,
            paymentInfo: {
              paymentStatus: 'paid',
              paymentMethod: receipt.paymentMethod,
              paymentDetail: receipt.paymentDetail,
              transactionId: receipt.transactionId,
              paidAt: receipt.paidAt,
            },
          });
          setCreated(reservation);
        }}
        onDone={() => {
          setCheckoutOpen(false);
          setPendingRes(null);
        }}
      />
    </Modal>
  );
}
