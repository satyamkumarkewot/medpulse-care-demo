import React, { useState } from 'react';
import {
  PhoneCall,
  Truck,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { getStoreOpenStatus, isMaskedDemoPhone } from '../../utils/helpers';

export function TrustBar() {
  const { addToast } = useStore();
  const openStatus = getStoreOpenStatus();
  const [pin, setPin] = useState('');
  const [pinResult, setPinResult] = useState(null);

  const handleEmergencyClick = (e) => {
    if (isMaskedDemoPhone(STORE_CONFIG.emergencyDisplay)) {
      e.preventDefault();
      addToast(`Demo Mode: Emergency Helpline ${STORE_CONFIG.emergencyDisplay}`, 'info');
    }
  };

  const checkPin = (e) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      setPinResult({
        ok: false,
        message: `Enter any 6-digit demo PIN (e.g., ${STORE_CONFIG.delivery.samplePinPlaceholder || '411001'})`,
      });
      return;
    }
    const lastDigit = Number(cleaned[5]);
    const eta = lastDigit % 2 === 0 ? 'Express 30-min Delivery Available' : 'Express 45-min Delivery Available';
    setPinResult({
      ok: true,
      message: `${eta} (PIN ${cleaned})`,
    });
  };

  return (
    <div className="border-b border-teal-100/80 bg-teal-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        {/* Left: Live open indicator + Emergency */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold">
            <span
              className={`h-2 w-2 rounded-full ${
                openStatus.isOpen ? 'bg-emerald-400 animate-pulse-soft' : 'bg-amber-400'
              }`}
            />
            <span>{openStatus.label}</span>
            <span className="hidden text-teal-200/80 sm:inline">• {openStatus.nextNote}</span>
          </div>

          <span className="hidden h-3.5 w-px bg-teal-700/80 sm:inline-block" />

          <a
            href={`tel:${STORE_CONFIG.emergencyHref}`}
            onClick={handleEmergencyClick}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-0.5 font-semibold text-rose-200 ring-1 ring-rose-400/30 transition hover:bg-rose-500/30"
          >
            <PhoneCall className="h-3 w-3" />
            <span>24×7 Emergency: {STORE_CONFIG.emergencyDisplay}</span>
          </a>
        </div>

        {/* Right: PIN Code Delivery Check */}
        <form onSubmit={checkPin} className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-teal-100">
            <Truck className="h-3.5 w-3.5 text-teal-300" />
            <span className="hidden md:inline font-medium">Home Delivery Check:</span>
          </div>
          <div className="flex items-center overflow-hidden rounded-lg bg-white/10 ring-1 ring-white/20 focus-within:ring-teal-300">
            <MapPin className="ml-2 h-3.5 w-3.5 text-teal-300" />
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (pinResult) setPinResult(null);
              }}
              placeholder={`Enter any 6-digit demo PIN (e.g., ${STORE_CONFIG.delivery.samplePinPlaceholder || '411001'})`}
              className="w-56 bg-transparent px-2 py-1 text-xs font-medium text-white placeholder-teal-200/75 focus:outline-none tabular-nums sm:w-60"
              aria-label="Check home delivery by PIN code"
            />
            <button
              type="submit"
              className="bg-teal-500 px-2.5 py-1 text-xs font-bold text-teal-950 transition hover:bg-teal-400"
            >
              Check
            </button>
          </div>
          {pinResult && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                pinResult.ok
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'bg-amber-500/20 text-amber-200'
              }`}
            >
              {pinResult.ok ? (
                <CheckCircle2 className="h-3 w-3 shrink-0" />
              ) : (
                <XCircle className="h-3 w-3 shrink-0" />
              )}
              <span>{pinResult.message}</span>
            </span>
          )}
        </form>
      </div>

      {/* Sub-strip for Drug License & Hours on Desktop */}
      <div className="hidden border-t border-teal-900 bg-teal-900/60 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] text-teal-100/90 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Licensed Pharmacy • DL: {STORE_CONFIG.drugLicenseNo} • GSTIN: {STORE_CONFIG.gstin}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-teal-300" />
              {STORE_CONFIG.workingHours.summary}
            </span>
          </div>
          <span className="font-medium text-teal-200">
            Free delivery on orders above ₹{STORE_CONFIG.delivery.freeAbove}
          </span>
        </div>
      </div>
    </div>
  );
}
