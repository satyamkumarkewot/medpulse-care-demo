import React from 'react';
import {
  ShoppingBag,
  BellRing,
  Repeat2,
  Building2,
  Package,
  ArrowRight,
  BookmarkCheck,
} from 'lucide-react';
import { formatINR } from '../../utils/helpers';
import { StockBadge, RxTag } from '../common/StatusBadge';

export function MedicineCard({ medicine, substitutes, onReserve, onNotify }) {
  const isOut = medicine.status === 'out_of_stock';
  const isLow = medicine.status === 'low_stock';

  return (
    <article
      className={`group flex flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 transition sm:p-5 ${
        isOut
          ? 'ring-red-200/90 bg-gradient-to-b from-red-50/30 to-white'
          : 'ring-slate-200/90 hover:shadow-md hover:ring-teal-200'
      }`}
    >
      {/* Top row: Category + Rx tag + Stock Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <RxTag rxRequired={medicine.rxRequired} />
          <span className="text-[11px] font-semibold text-slate-400">{medicine.category}</span>
        </div>
        <StockBadge status={medicine.status} qty={medicine.stockQty} />
      </div>

      {/* Name & Salt */}
      <div className="mt-3 flex-1">
        <h3 className="text-base font-bold text-slate-900 sm:text-[17px]">{medicine.name}</h3>
        <p className="mt-1 text-xs font-medium leading-relaxed text-teal-800 bg-teal-50/70 inline-block rounded-md px-2 py-0.5">
          {medicine.salt}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            {medicine.packSize}
          </span>
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            {medicine.manufacturer}
          </span>
        </div>

        {medicine.reservedQty > 0 && !isOut && (
          <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
            <BookmarkCheck className="h-3.5 w-3.5" />
            {medicine.reservedQty} held for pickup
          </p>
        )}
      </div>

      {/* Auto Same-Salt Substitute Suggestions when Out of Stock */}
      {isOut && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <Repeat2 className="h-3.5 w-3.5 text-emerald-700" />
            {substitutes.length > 0
              ? 'Same-Salt In-Stock Substitutes:'
              : 'Need an alternative? Ask our pharmacist.'}
          </div>
          {substitutes.length > 0 ? (
            <ul className="mt-2 space-y-1.5">
              {substitutes.slice(0, 3).map((sub) => {
                const saving = medicine.mrp - sub.mrp;
                return (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 ring-1 ring-emerald-200/80"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{sub.name}</p>
                      <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {formatINR(sub.mrp)}
                        {saving > 1 && (
                          <span className="ml-1.5 font-semibold text-emerald-700">
                            Save {formatINR(saving)}
                          </span>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onReserve(sub)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-teal-800"
                    >
                      Reserve
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-1 text-[11px] text-emerald-800/80">
              Our pharmacist can suggest an exact generic salt alternative within 5 minutes.
            </p>
          )}
        </div>
      )}

      {/* Footer: Price & Action */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">MRP</p>
          <p className="text-lg font-extrabold text-slate-900 tabular-nums">
            {formatINR(medicine.mrp)}
          </p>
        </div>

        {isOut ? (
          <button
            type="button"
            onClick={() => onNotify(medicine)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
          >
            <BellRing className="h-3.5 w-3.5" />
            Notify Me / Request
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onReserve(medicine)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm transition ${
              isLow
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-teal-700 hover:bg-teal-800'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Reserve Pickup
          </button>
        )}
      </div>
    </article>
  );
}
