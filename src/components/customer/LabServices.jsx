import React, { useState } from 'react';
import { FlaskConical, Home, Check, Clock, ArrowRight, CreditCard } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/helpers';
import { PaymentCheckoutModal } from '../common/PaymentCheckoutModal';

export function LabServices() {
  const { openQuickAsk, createLabOrder } = useStore();
  const [selectedPackageId, setSelectedPackageId] = useState(
    STORE_CONFIG.labPackages[0]?.id ?? null
  );
  const [payingPkg, setPayingPkg] = useState(null);

  return (
    <section
      id="lab-tests"
      className="scroll-mt-20 border-t border-slate-200/80 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <FlaskConical className="h-3.5 w-3.5" />
              Diagnostics &amp; Preventive Care
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Lab Tests &amp; Health Checkup Packages
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Certified partner lab with morning home sample collection across{' '}
              {STORE_CONFIG.city.includes('X') ? 'nearby zones' : STORE_CONFIG.city}.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_CONFIG.labPackages.map((pkg) => {
            const discount = Math.round(((pkg.mrp - pkg.offerPrice) / pkg.mrp) * 100);
            const isSelected = selectedPackageId === pkg.id;
            return (
              <div
                key={pkg.id}
                onClick={() => setSelectedPackageId(pkg.id)}
                className={`relative flex cursor-pointer flex-col rounded-2xl p-5 transition-all duration-200 ${
                  isSelected
                    ? 'border-2 border-teal-600 bg-teal-50/40 shadow-md ring-1 ring-teal-600/20'
                    : 'border border-slate-200 bg-white hover:border-teal-300 hover:shadow-sm'
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-teal-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                    Most Booked
                  </span>
                )}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{pkg.name}</h3>
                </div>
                <p className="mt-1 text-xs font-semibold text-teal-700">
                  {pkg.testsCount} Parameters Included
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5">
                    <Home className="h-3 w-3 text-teal-600" />
                    {pkg.sampleType}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5">
                    <Clock className="h-3 w-3 text-amber-600" />
                    {pkg.reportTime}
                  </span>
                </div>

                <ul className="mt-4 flex-1 space-y-1.5">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                        {formatINR(pkg.offerPrice)}
                      </span>
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        {formatINR(pkg.mrp)}
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      {discount}% OFF
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPackageId(pkg.id);
                        openQuickAsk(
                          `Lab Test Inquiry: ${pkg.name} (${formatINR(pkg.offerPrice)}). Please share morning home sample collection slot.`
                        );
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-teal-200 bg-white px-2.5 py-2 text-xs font-bold text-teal-800 transition hover:border-teal-400 hover:bg-teal-50 whitespace-nowrap"
                    >
                      Inquire
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPackageId(pkg.id);
                        setPayingPkg(pkg);
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal-700 px-2.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800 whitespace-nowrap"
                    >
                      <CreditCard className="h-3.5 w-3.5 shrink-0" />
                      Pay {formatINR(pkg.offerPrice)}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <PaymentCheckoutModal
        open={Boolean(payingPkg)}
        onClose={() => setPayingPkg(null)}
        amount={payingPkg?.offerPrice || 0}
        title={payingPkg?.name || ''}
        subtitle={
          payingPkg
            ? `${payingPkg.testsCount} Parameters • ${payingPkg.sampleType}`
            : ''
        }
        requirePatientDetails
        onPaymentSuccess={(receipt) => {
          if (!payingPkg) return;
          createLabOrder({
            pkg: payingPkg,
            patientName: receipt.patientName,
            phone: receipt.phone,
            paymentInfo: {
              paymentStatus: 'paid',
              paymentMethod: receipt.paymentMethod,
              paymentDetail: receipt.paymentDetail,
              transactionId: receipt.transactionId,
              paidAt: receipt.paidAt,
            },
          });
        }}
        onDone={() => setPayingPkg(null)}
      />
    </section>
  );
}
