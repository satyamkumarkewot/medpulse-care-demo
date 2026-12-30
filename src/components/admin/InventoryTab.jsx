import React, { useMemo, useState } from 'react';
import { Search, Plus, Minus, Check, Pencil } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { RxTag } from '../common/StatusBadge';
import { formatINR } from '../../utils/helpers';
import { AddMedicineModal } from './AddMedicineModal';

export function InventoryTab() {
  const {
    medicines,
    setMedicineStatus,
    adjustMedicineQty,
    updateMedicinePrice,
  } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.salt.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [medicines, search, statusFilter]);

  const startPriceEdit = (med) => {
    setEditingPriceId(med.id);
    setPriceDraft(String(med.mrp));
  };

  const savePriceEdit = (medId) => {
    updateMedicinePrice(medId, priceDraft);
    setEditingPriceId(null);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine or salt to toggle stock..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-medium focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { k: 'all', l: 'All' },
              { k: 'in_stock', l: 'In' },
              { k: 'low_stock', l: 'Low' },
              { k: 'out_of_stock', l: 'Out' },
            ].map((f) => (
              <button
                key={f.k}
                type="button"
                onClick={() => setStatusFilter(f.k)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  statusFilter === f.k
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.l}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </button>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Medicine &amp; Salt</th>
                <th className="px-4 py-3">Batch / Expiry</th>
                <th className="px-4 py-3">MRP / GST</th>
                <th className="px-4 py-3">Qty +/-</th>
                <th className="px-4 py-3">1-Click Status Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((med) => (
                <tr key={med.id} className="transition hover:bg-teal-50/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <RxTag rxRequired={med.rxRequired} />
                      <span className="font-bold text-slate-900">{med.name}</span>
                      {med.reservedQty > 0 && (
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 ring-1 ring-teal-200">
                          {med.reservedQty} held
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {med.salt} • {med.packSize}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-xs tabular-nums">
                    <p className="font-bold text-slate-800">{med.batchNo || '—'}</p>
                    <p className="text-[11px] text-slate-500">Exp: {med.expiry || '—'}</p>
                  </td>

                  <td className="px-4 py-3">
                    {editingPriceId === med.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="0.01"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && savePriceEdit(med.id)}
                          autoFocus
                          className="w-20 rounded-lg border border-teal-500 px-2 py-1 text-xs font-bold tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => savePriceEdit(med.id)}
                          className="rounded-lg bg-teal-700 p-1 text-white hover:bg-teal-800"
                          aria-label="Save price"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => startPriceEdit(med)}
                          className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 font-bold text-slate-900 tabular-nums transition hover:bg-slate-100"
                          title="Click to edit MRP"
                        >
                          {formatINR(med.mrp)}
                          <Pencil className="h-3 w-3 text-slate-300 transition group-hover:text-teal-700" />
                        </button>
                        <p className="pl-2 text-[10px] font-semibold text-teal-700 tabular-nums">
                          GST {med.gstPercent || 12}%
                        </p>
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => adjustMedicineQty(med.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-50"
                        aria-label="Decrease stock"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-extrabold text-slate-900 tabular-nums">
                        {med.stockQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustMedicineQty(med.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-50"
                        aria-label="Increase stock"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setMedicineStatus(med.id, 'in_stock')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          med.status === 'in_stock'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                      >
                        In Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => setMedicineStatus(med.id, 'low_stock')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          med.status === 'low_stock'
                            ? 'bg-amber-500 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-amber-50 hover:text-amber-800'
                        }`}
                      >
                        Low Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => setMedicineStatus(med.id, 'out_of_stock')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          med.status === 'out_of_stock'
                            ? 'bg-red-600 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-red-50 hover:text-red-700'
                        }`}
                      >
                        Out of Stock
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                    No medicines found matching &ldquo;{search}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddMedicineModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
