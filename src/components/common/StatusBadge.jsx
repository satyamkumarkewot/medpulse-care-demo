import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Coffee,
  Stethoscope,
  PackageCheck,
} from 'lucide-react';

const BADGE_STYLES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  teal: 'bg-teal-50 text-teal-800 ring-teal-200',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export function StockBadge({ status, qty }) {
  if (status === 'in_stock') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.green}`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        In Stock
      </span>
    );
  }
  if (status === 'low_stock') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        Low Stock{typeof qty === 'number' && qty > 0 ? ` • Only ${qty} left` : ''}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.red}`}
    >
      <XCircle className="h-3.5 w-3.5 shrink-0" />
      Out of Stock
    </span>
  );
}

export function DoctorStatusBadge({ status, nextShiftLabel }) {
  if (status === 'sitting_now') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.green}`}
      >
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
        Sitting Now
      </span>
    );
  }
  if (status === 'on_break') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
      >
        <Coffee className="h-3.5 w-3.5 shrink-0" />
        On Break
      </span>
    );
  }
  if (status === 'next_shift') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0" />
        Next Shift{nextShiftLabel ? ` at ${nextShiftLabel}` : ''}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.red}`}
    >
      <XCircle className="h-3.5 w-3.5 shrink-0" />
      Not Available Today
    </span>
  );
}

export function InquiryStatusBadge({ status }) {
  if (status === 'available_pickup') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.green}`}
      >
        <PackageCheck className="h-3.5 w-3.5 shrink-0" />
        Available — Ready for Pickup
      </span>
    );
  }
  if (status === 'available_evening') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0" />
        Available by Evening
      </span>
    );
  }
  if (status === 'out_of_stock') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.red}`}
      >
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Out of Stock (Substitute Suggested)
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
    >
      <Stethoscope className="h-3.5 w-3.5 shrink-0" />
      Pending Pharmacist Reply
    </span>
  );
}

export function BookingStatusBadge({ status }) {
  if (status === 'completed') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.teal}`}
      >
        Completed
      </span>
    );
  }
  if (status === 'cancelled') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.red}`}
      >
        Cancelled
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.green}`}
    >
      Confirmed
    </span>
  );
}

export function RxTag({ rxRequired }) {
  return rxRequired ? (
    <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold tracking-wide text-rose-700 ring-1 ring-inset ring-rose-200">
      Rx
    </span>
  ) : (
    <span className="inline-flex items-center rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold tracking-wide text-teal-700 ring-1 ring-inset ring-teal-200">
      OTC
    </span>
  );
}

export function StaffDutyBadge({ status }) {
  if (status === 'on_duty') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.green}`}
      >
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
        On Duty Now
      </span>
    );
  }
  if (status === 'on_break') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
      >
        <Coffee className="h-3.5 w-3.5 shrink-0" />
        On Break
      </span>
    );
  }
  if (status === 'evening_shift') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.amber}`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0" />
        Evening Shift
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${BADGE_STYLES.red}`}
    >
      <XCircle className="h-3.5 w-3.5 shrink-0" />
      Off Duty
    </span>
  );
}

export function PaymentStatusBadge({ status, method, counterLabel = 'Pay at Counter' }) {
  if (status === 'paid') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset whitespace-nowrap ${BADGE_STYLES.green}`}
      >
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        Paid ({method || 'UPI'})
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${BADGE_STYLES.slate}`}
    >
      <Clock className="h-3 w-3 shrink-0" />
      {counterLabel}
    </span>
  );
}
