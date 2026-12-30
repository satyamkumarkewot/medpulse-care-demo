import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Printer,
  MessageCircle,
  ShieldCheck,
  Activity,
  BadgeCheck,
  CreditCard,
} from 'lucide-react';
import { Modal } from './Modal';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import {
  buildWhatsAppUrl,
  formatDateTimeIST,
  formatINRStrict,
  handleDemoWhatsAppClick,
  printDocument,
} from '../../utils/helpers';

function InvoiceSheet({ invoice, forPrint = false }) {
  const cgst = Number(((invoice.gstTotal || 0) / 2).toFixed(2));
  const sgst = Number(((invoice.gstTotal || 0) / 2).toFixed(2));

  return (
    <div
      className={`rounded-xl border border-teal-700/30 bg-white text-slate-900 ${
        forPrint ? 'w-full shadow-none' : 'overflow-hidden shadow-sm'
      }`}
    >
      {/* Store Letterhead — balanced padding & overflow:visible to prevent clipping */}
      <div
        className={`print-keep-together bg-teal-800 text-white ${
          forPrint
            ? 'rounded-t-xl flex flex-row items-start justify-between gap-6 px-6 py-5'
            : 'flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-5'
        }`}
        style={{ overflow: 'visible' }}
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div className="space-y-1 min-w-0">
            <h4 className="text-xl font-extrabold tracking-tight leading-snug text-white">
              {STORE_CONFIG.brandName}
            </h4>
            <p className="text-xs font-medium text-teal-100 leading-snug">
              {STORE_CONFIG.storeTagline}
            </p>
            <p className="pt-0.5 text-[11px] text-teal-100/90 leading-snug">
              {STORE_CONFIG.addressLine1}, {STORE_CONFIG.addressLine2}
            </p>
            <p className="text-[11px] text-teal-100/90 leading-snug">
              Ph: {STORE_CONFIG.phoneDisplay} &nbsp;•&nbsp; Email: {STORE_CONFIG.email}
            </p>
          </div>
        </div>

        <div
          className={`shrink-0 rounded-xl bg-teal-900/70 px-4 py-3 text-[11px] leading-relaxed ring-1 ring-white/20 ${
            forPrint ? 'text-right min-w-[215px]' : 'text-left sm:text-right sm:min-w-[215px]'
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-teal-200">
            Tax Invoice
          </p>
          <p className="mt-1 text-sm font-extrabold text-white tabular-nums">{invoice.id}</p>
          <p className="text-teal-100 tabular-nums">{formatDateTimeIST(invoice.createdAt)}</p>
          <div className="mt-1.5 border-t border-white/15 pt-1.5 space-y-0.5">
            <p className="font-semibold text-emerald-200 tabular-nums">
              GSTIN: {STORE_CONFIG.gstin}
            </p>
            <p className="font-semibold text-teal-100 tabular-nums">
              DL No: {STORE_CONFIG.drugLicenseNo}
            </p>
          </div>
        </div>
      </div>

      {/* Patient & Doctor Meta */}
      <div
        className={`print-keep-together grid gap-4 border-b border-slate-200 bg-[#F0FDFA]/80 text-xs ${
          forPrint ? 'grid-cols-3 px-6 py-3.5' : 'grid-cols-1 px-4 py-3 sm:grid-cols-3 sm:px-6 sm:py-3.5'
        }`}
      >
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Patient Name
          </span>
          <p className="mt-0.5 text-sm font-bold text-slate-900">{invoice.patientName}</p>
          <p className="text-slate-600 tabular-nums">+91 {invoice.phone}</p>
        </div>
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Prescribed By
          </span>
          <p className="mt-0.5 font-bold text-slate-900">{invoice.doctorName || 'Self / OTC'}</p>
        </div>
        <div className={forPrint ? 'text-right' : 'sm:text-right'}>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Payment Mode
          </span>
          <p
            className={`mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-bold text-emerald-800 ${
              forPrint ? 'ml-auto' : 'sm:ml-auto'
            }`}
          >
            <CreditCard className="h-3 w-3" />
            {invoice.paymentMode} • Paid
          </p>
        </div>
      </div>

      {/* Itemized GST Table (no scroll clipping in print mode) */}
      {!forPrint && (
        <p className="border-b border-slate-100 bg-slate-50/70 px-4 py-1.5 text-[11px] font-medium text-teal-700 sm:hidden">
          Swipe table left/right to view all GST columns →
        </p>
      )}
      <div className={forPrint ? 'w-full' : 'overflow-x-auto'}>
        <table
          className={`w-full border-collapse text-left text-xs ${
            forPrint ? '' : 'min-w-[620px]'
          }`}
        >
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-600">
              <th className="py-2.5 pl-6 pr-2 w-8">#</th>
              <th className="px-2 py-2.5">Medicine Name</th>
              <th className="px-2 py-2.5">Batch No.</th>
              <th className="px-2 py-2.5">Expiry</th>
              <th className="px-2 py-2.5 text-center">Qty</th>
              <th className="px-2 py-2.5 text-right">MRP ₹</th>
              <th className="px-2 py-2.5 text-right">Disc %</th>
              <th className="px-2 py-2.5 text-right">GST %</th>
              <th className="py-2.5 pl-2 pr-6 text-right">Net Total ₹</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoice.items.map((item, idx) => (
              <tr key={`${item.medicineName}-${idx}`} className="print-keep-together">
                <td className="py-2.5 pl-6 pr-2 text-slate-400 tabular-nums">{idx + 1}</td>
                <td className="px-2 py-2.5 font-bold text-slate-900">{item.medicineName}</td>
                <td className="px-2 py-2.5 font-medium text-slate-600 tabular-nums">
                  {item.batchNo || '—'}
                </td>
                <td className="px-2 py-2.5 font-medium text-slate-600 tabular-nums">
                  {item.expiry || '—'}
                </td>
                <td className="px-2 py-2.5 text-center font-bold text-slate-900 tabular-nums">
                  {item.qty}
                </td>
                <td className="px-2 py-2.5 text-right text-slate-700 tabular-nums">
                  {formatINRStrict(item.mrp)}
                </td>
                <td className="px-2 py-2.5 text-right font-semibold text-emerald-700 tabular-nums">
                  {item.discountPercent > 0 ? `${item.discountPercent}%` : '0%'}
                </td>
                <td className="px-2 py-2.5 text-right text-slate-600 tabular-nums">
                  {item.gstPercent}%
                </td>
                <td className="py-2.5 pl-2 pr-6 text-right font-extrabold text-slate-900 tabular-nums">
                  {formatINRStrict(item.netTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* GST Breakup & Grand Total Summary */}
      <div
        className={`print-keep-together grid gap-5 border-t border-slate-200 bg-slate-50/70 ${
          forPrint ? 'grid-cols-2 px-6 py-4' : 'grid-cols-1 px-4 py-4 sm:grid-cols-2 sm:px-6'
        }`}
      >
        <div className="space-y-2 text-[11px] text-slate-600">
          <p className="font-bold uppercase tracking-wider text-slate-500">
            GST Summary (Inclusive in MRP)
          </p>
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200/80 tabular-nums">
            <div>
              <span className="block text-[10px] text-slate-400">Taxable Amt</span>
              <span className="font-bold text-slate-800">
                {formatINRStrict(invoice.taxableAmount)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-400">CGST</span>
              <span className="font-bold text-slate-800">{formatINRStrict(cgst)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-400">SGST</span>
              <span className="font-bold text-slate-800">{formatINRStrict(sgst)}</span>
            </div>
          </div>
          <p className="flex items-start gap-1.5 pt-1 text-[10px] leading-snug text-slate-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
            <span>
              Goods once sold will be exchanged within 7 days with original bill &amp; intact
              strip. Fictional demo invoice for SaaS showcase.
            </span>
          </p>
        </div>

        <div className="space-y-1.5 text-xs sm:pl-6">
          <div className="flex justify-between text-slate-600">
            <span>MRP Subtotal</span>
            <span className="font-semibold tabular-nums">{formatINRStrict(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-emerald-700">
            <span>Total Discount Saved</span>
            <span className="font-semibold tabular-nums">
              − {formatINRStrict(invoice.totalDiscount)}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Total GST (CGST + SGST)</span>
            <span className="font-semibold tabular-nums">{formatINRStrict(invoice.gstTotal)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-300 pt-2.5 text-base font-extrabold text-teal-900">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatINRStrict(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Dispensed & Verified By Footer */}
      <div
        className={`print-keep-together flex gap-2 border-t border-slate-200 bg-white text-xs rounded-b-xl ${
          forPrint
            ? 'flex-row items-center justify-between px-6 py-3.5'
            : 'flex-col px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <BadgeCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Dispensed &amp; Verified By
            </p>
            <p className="font-bold text-slate-900">
              {invoice.dispensedBy}{' '}
              <span className="font-medium text-slate-500">— {invoice.dispensedRole}</span>
            </p>
          </div>
        </div>
        <p className={`text-[10px] font-medium text-slate-400 ${forPrint ? 'text-right' : 'sm:text-right'}`}>
          Computer-generated GST invoice • Authorized signatory not required
        </p>
      </div>
    </div>
  );
}

export function TaxInvoiceModal({ invoice, onClose }) {
  const { addToast } = useStore();

  useEffect(() => {
    if (!invoice && typeof document !== 'undefined') {
      if (document.body.getAttribute('data-print-mode') === 'invoice') {
        document.body.removeAttribute('data-print-mode');
      }
    }
  }, [invoice]);

  if (!invoice) return null;

  const shareText = [
    `*${STORE_CONFIG.brandName} — Tax Invoice*`,
    `Invoice No: ${invoice.id}`,
    `Patient: ${invoice.patientName}`,
    `Doctor: ${invoice.doctorName}`,
    `Items: ${invoice.items.map((i) => `${i.medicineName} x${i.qty}`).join(', ')}`,
    `Total Paid: ${formatINRStrict(invoice.grandTotal)} (${invoice.paymentMode})`,
    `GSTIN: ${STORE_CONFIG.gstin} | DL: ${STORE_CONFIG.drugLicenseNo}`,
    `Dispensed By: ${invoice.dispensedBy}`,
  ].join('\n');

  const handlePrintInvoice = () => {
    printDocument('invoice');
  };

  return (
    <>
      <Modal
        open={Boolean(invoice)}
        onClose={onClose}
        title={`Tax Invoice — ${invoice.id}`}
        subtitle="Authentic Indian Pharmacy GST Invoice (Print or Save as 1-Page A4 PDF)"
        maxWidth="max-w-3xl"
        panelClassName="w-[95vw] max-h-[85vh]"
        bodyClassName="p-4 sm:p-6"
      >
        <div className="space-y-4">
          <InvoiceSheet invoice={invoice} forPrint={false} />

          {/* Action Buttons (never inside print portal) */}
          <div className="no-print flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <a
              href={buildWhatsAppUrl(shareText, invoice.phone)}
              onClick={(e) => handleDemoWhatsAppClick(e, invoice.phone, addToast, 'Share Bill on WhatsApp')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              Share Bill on WhatsApp
            </a>
            <button
              type="button"
              onClick={handlePrintInvoice}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800 sm:w-auto"
            >
              <Printer className="h-4 w-4" />
              Download PDF / Print Invoice
            </button>
          </div>
        </div>
      </Modal>

      {/* Dedicated root-level React Portal directly under <body> for 1/1 A4 print */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div id="printable-invoice">
            <InvoiceSheet invoice={invoice} forPrint />
          </div>,
          document.body
        )}
    </>
  );
}
