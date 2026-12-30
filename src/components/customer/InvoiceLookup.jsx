import React, { useMemo, useState } from 'react';
import {
  FileText,
  Search,
  Printer,
  BadgeCheck,
  X,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINRStrict, formatShortDateIST } from '../../utils/helpers';
import { TaxInvoiceModal } from '../common/TaxInvoiceModal';

export function InvoiceLookup() {
  const { invoices } = useStore();
  const [query, setQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const samplePills = useMemo(() => invoices.slice(0, 3), [invoices]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, '');
    if (!q) return [];
    return invoices.filter((inv) => {
      const idMatch = inv.id.toLowerCase().replace(/\s+/g, '').includes(q);
      const phoneMatch = inv.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '___');
      const nameMatch = inv.patientName.toLowerCase().includes(query.trim().toLowerCase());
      return idMatch || phoneMatch || nameMatch;
    });
  }, [invoices, query]);

  return (
    <section
      id="invoices"
      className="scroll-mt-20 border-t border-slate-200/80 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
            <FileText className="h-3.5 w-3.5" />
            Paperless GST Billing
          </div>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Download Medicine Invoice
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Retrieve any pharmacy GST tax invoice instantly using your{' '}
            <strong className="text-slate-700">Mobile Number</strong> or{' '}
            <strong className="text-slate-700">Invoice Number</strong> (e.g., INV-2026-1042).
          </p>

          {/* Search input */}
          <div className="relative mx-auto mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-600" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Invoice No. (INV-2026-1042) or Mobile Number..."
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50/70 py-3.5 pl-12 pr-20 text-sm font-semibold text-slate-900 transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-100"
              aria-label="Lookup medicine invoice by mobile or invoice number"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-xl bg-slate-200/70 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          {/* 1-Click Sample Invoice Demo Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              Try Sample Invoice:
            </span>
            {samplePills.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => {
                  setQuery(inv.id);
                  setSelectedInvoice(inv);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-[#F0FDFA] px-3 py-1 text-xs font-bold text-teal-800 transition hover:bg-teal-100 tabular-nums"
              >
                <span>{inv.id}</span>
                <span className="text-teal-600/80">• {inv.patientName.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Results */}
        {query.trim() && (
          <div className="mx-auto mt-8 max-w-4xl">
            {matches.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                <p className="text-sm font-bold text-slate-700">
                  No invoice found for &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Try clicking one of the sample pills above, or generate a new bill in Store Admin
                  → Billing &amp; Invoices.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {matches.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-[#F0FDFA]/40 p-5 shadow-sm transition hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="rounded-md bg-teal-700 px-2.5 py-0.5 text-xs font-extrabold text-white tabular-nums">
                            {inv.id}
                          </span>
                          <h3 className="mt-2 text-base font-bold text-slate-900">
                            {inv.patientName}
                          </h3>
                          <p className="text-xs text-slate-500 tabular-nums">
                            +91 {inv.phone} • {formatShortDateIST(inv.createdAt)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                          <CreditCard className="h-3 w-3" />
                          {inv.paymentMode}
                        </span>
                      </div>

                      <div className="mt-3 rounded-xl bg-white p-3 text-xs text-slate-600 ring-1 ring-slate-200/80">
                        <p className="font-semibold text-slate-800">
                          {inv.items.length} medicine(s):{' '}
                          <span className="font-normal text-slate-600">
                            {inv.items.map((i) => `${i.medicineName} (×${i.qty})`).join(', ')}
                          </span>
                        </p>
                        <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-teal-700">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Dispensed by {inv.dispensedBy}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-teal-100 pt-3.5">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Grand Total
                        </span>
                        <p className="text-lg font-extrabold text-teal-900 tabular-nums">
                          {formatINRStrict(inv.grandTotal)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
                      >
                        <Printer className="h-4 w-4" />
                        View / Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <TaxInvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </section>
  );
}
