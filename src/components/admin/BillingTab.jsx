import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Receipt,
  Printer,
  MessageCircle,
  Search,
  BadgeCheck,
  CreditCard,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TaxInvoiceModal } from '../common/TaxInvoiceModal';
import {
  buildWhatsAppUrl,
  calculateInvoiceTotals,
  formatDateTimeIST,
  formatINRStrict,
  handleDemoWhatsAppClick,
} from '../../utils/helpers';

export function BillingTab() {
  const { medicines, doctors, staff, invoices, createInvoice, addToast } = useStore();

  const [subTab, setSubTab] = useState('new'); // 'new' | 'history'
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [doctorName, setDoctorName] = useState(doctors[0]?.name || 'Self / OTC');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [staffId, setStaffId] = useState(
    staff.find((s) => s.status === 'on_duty' && s.isPharmacist)?.id || staff[0]?.id || ''
  );

  // Line items for Quick Bill Generator
  const availableMeds = useMemo(
    () => medicines.filter((m) => m.stockQty > 0),
    [medicines]
  );

  const [lines, setLines] = useState(() => {
    const first = medicines.find((m) => m.stockQty > 0);
    if (!first) return [];
    return [
      {
        uid: 'row-1',
        medicineId: first.id,
        medicineName: first.name,
        batchNo: first.batchNo || 'BT-001',
        expiry: first.expiry || '12/2027',
        qty: 1,
        mrp: first.mrp,
        discountPercent: 5,
        gstPercent: first.gstPercent || 12,
      },
    ];
  });

  const [error, setError] = useState('');
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [historySearch, setHistorySearch] = useState('');

  const totals = useMemo(() => calculateInvoiceTotals(lines), [lines]);

  const addLine = () => {
    const fallback = availableMeds.find(
      (m) => !lines.some((l) => l.medicineId === m.id)
    ) || availableMeds[0];
    if (!fallback) return;
    setLines((prev) => [
      ...prev,
      {
        uid: `row-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        medicineId: fallback.id,
        medicineName: fallback.name,
        batchNo: fallback.batchNo || 'BT-001',
        expiry: fallback.expiry || '12/2027',
        qty: 1,
        mrp: fallback.mrp,
        discountPercent: 5,
        gstPercent: fallback.gstPercent || 12,
      },
    ]);
  };

  const handleSelectMedicine = (uid, medId) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    setLines((prev) =>
      prev.map((row) =>
        row.uid === uid
          ? {
              ...row,
              medicineId: med.id,
              medicineName: med.name,
              batchNo: med.batchNo || 'BT-001',
              expiry: med.expiry || '12/2027',
              mrp: med.mrp,
              gstPercent: med.gstPercent || 12,
              qty: Math.min(row.qty || 1, Math.max(1, med.stockQty)),
            }
          : row
      )
    );
  };

  const updateLine = (uid, field, val) => {
    setLines((prev) =>
      prev.map((row) => (row.uid === uid ? { ...row, [field]: val } : row))
    );
  };

  const removeLine = (uid) => {
    setLines((prev) => prev.filter((row) => row.uid !== uid));
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setError('Please enter patient name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number (used for Customer Invoice Lookup).');
      return;
    }
    if (lines.length === 0) {
      setError('Add at least one medicine to generate the bill.');
      return;
    }
    const staffMember = staff.find((s) => s.id === staffId) || staff[0];
    const invoice = createInvoice({
      patientName,
      phone,
      doctorName,
      paymentMode,
      staffMember,
      rawItems: lines,
    });
    setPreviewInvoice(invoice);
    setPatientName('');
    setPhone('');
    setError('');
    setSubTab('history');
  };

  const filteredInvoices = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.id.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '___')
    );
  }, [invoices, historySearch]);

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('new')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            subTab === 'new'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <Plus className="h-4 w-4" />
          Quick Bill Generator
        </button>
        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            subTab === 'history'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <Receipt className="h-4 w-4" />
          Invoice History ({invoices.length})
        </button>
      </div>

      {/* 1. Quick Bill Generator */}
      {subTab === 'new' && (
        <form onSubmit={handleGenerate} className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Form & Items */}
          <div className="space-y-5 xl:col-span-8">
            {/* Patient / Doctor / Staff Details */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90">
              <h2 className="text-sm font-extrabold text-slate-900">
                Patient &amp; Billing Details
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Patient Name *
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => {
                      setPatientName(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g. Rajesh Kulkarni"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Mobile Number * <span className="font-normal text-slate-400">(for invoice lookup)</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError('');
                    }}
                    placeholder="98XXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100 tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Prescribing Doctor
                  </label>
                  <select
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.specialty})
                      </option>
                    ))}
                    <option value="Self / OTC">Self / OTC (Walk-in)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Dispensing Chemist / Staff
                  </label>
                  <select
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Medicines (Auto-fills Batch, Expiry, MRP &amp; GST %)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Quantities are automatically deducted from live Inventory on bill generation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addLine}
                  className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 ring-1 ring-teal-200 transition hover:bg-teal-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Item
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {lines.map((row) => {
                  const stockMed = medicines.find((m) => m.id === row.medicineId);
                  const lineTotal =
                    (Number(row.qty) || 1) *
                    (Number(row.mrp) || 0) *
                    (1 - (Number(row.discountPercent) || 0) / 100);
                  return (
                    <div
                      key={row.uid}
                      className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/80"
                    >
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-end">
                        <div className="sm:col-span-5">
                          <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
                            Medicine
                          </label>
                          <select
                            value={row.medicineId}
                            onChange={(e) => handleSelectMedicine(row.uid, e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 focus:border-teal-600 focus:outline-none"
                          >
                            {availableMeds.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} (Stock: {m.stockQty} • ₹{m.mrp})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-3 gap-2 sm:col-span-5">
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
                              Qty
                            </label>
                            <input
                              type="number"
                              min="1"
                              max={Math.max(1, stockMed?.stockQty || 10)}
                              value={row.qty}
                              onChange={(e) =>
                                updateLine(row.uid, 'qty', Math.max(1, Number(e.target.value) || 1))
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-bold tabular-nums focus:border-teal-600 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
                              Disc %
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="50"
                              value={row.discountPercent}
                              onChange={(e) =>
                                updateLine(
                                  row.uid,
                                  'discountPercent',
                                  Math.min(50, Math.max(0, Number(e.target.value) || 0))
                                )
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-bold tabular-nums focus:border-teal-600 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
                              Net ₹
                            </label>
                            <div className="flex h-[34px] items-center rounded-lg bg-white px-2 text-xs font-extrabold text-teal-900 ring-1 ring-slate-200 tabular-nums">
                              ₹{lineTotal.toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => removeLine(row.uid)}
                            className="inline-flex h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sm:hidden">Remove</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500 tabular-nums">
                        <span>Batch: <strong>{row.batchNo}</strong></span>
                        <span>Exp: <strong>{row.expiry}</strong></span>
                        <span>MRP: <strong>{formatINRStrict(row.mrp)}</strong></span>
                        <span>GST: <strong>{row.gstPercent}%</strong></span>
                      </div>
                    </div>
                  );
                })}
                {lines.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No items added yet. Click <strong>Add Item</strong> above.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Summary Card */}
          <div className="xl:col-span-4">
            <div className="sticky top-20 rounded-2xl bg-white p-5 shadow-md ring-1 ring-teal-200">
              <h3 className="text-sm font-extrabold text-slate-900">Invoice Summary</h3>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>MRP Subtotal ({totals.items.length} item)</span>
                  <span className="font-semibold tabular-nums">
                    {formatINRStrict(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Total Discount</span>
                  <span className="font-semibold tabular-nums">
                    − {formatINRStrict(totals.totalDiscount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Value</span>
                  <span className="font-semibold tabular-nums">
                    {formatINRStrict(totals.taxableAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST + SGST (Incl.)</span>
                  <span className="font-semibold tabular-nums">
                    {formatINRStrict(totals.gstTotal)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-teal-900">
                  <span>Payable Total</span>
                  <span className="tabular-nums">{formatINRStrict(totals.grandTotal)}</span>
                </div>
              </div>

              {/* Payment Mode */}
              <div className="mt-5">
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Payment Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Cash', 'Card'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        paymentMode === mode
                          ? 'border-teal-600 bg-teal-700 text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-teal-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
              >
                <Receipt className="h-4 w-4" />
                Generate Bill &amp; Deduct Stock
              </button>
              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                Immediately searchable &amp; printable in Customer View → Invoices
              </p>
            </div>
          </div>
        </form>
      )}

      {/* 2. Invoice History Table */}
      {subTab === 'history' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search invoice ID, patient name or mobile..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-medium focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Invoice ID</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Dispensed By</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-right">Grand Total</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-teal-50/20">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-teal-50 px-2 py-0.5 font-extrabold text-teal-900 ring-1 ring-teal-200 tabular-nums">
                          {inv.id}
                        </span>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDateTimeIST(inv.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{inv.patientName}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          +91 {inv.phone} • {inv.items.length} item(s)
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="inline-flex items-center gap-1 font-semibold text-slate-800">
                          <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />
                          {inv.dispensedBy}
                        </p>
                        <p className="text-[11px] text-slate-400">{inv.doctorName}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-800 ring-1 ring-emerald-200">
                          <CreditCard className="h-3 w-3" />
                          {inv.paymentMode}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatINRStrict(inv.grandTotal)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewInvoice(inv)}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 font-bold text-white hover:bg-teal-800"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            PDF / Print
                          </button>
                          <a
                            href={buildWhatsAppUrl(
                              `Hi ${inv.patientName}, your pharmacy GST invoice ${inv.id} for ${formatINRStrict(inv.grandTotal)} is ready.`,
                              inv.phone
                            )}
                            onClick={(e) =>
                              handleDemoWhatsAppClick(e, inv.phone, addToast, 'WhatsApp Invoice')
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            title="Share on WhatsApp"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredInvoices.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        No invoices match &ldquo;{historySearch}&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <TaxInvoiceModal invoice={previewInvoice} onClose={() => setPreviewInvoice(null)} />
    </div>
  );
}
