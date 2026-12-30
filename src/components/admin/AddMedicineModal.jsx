import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useStore } from '../../context/StoreContext';

const CATEGORIES = [
  'Fever & Pain',
  'Antibiotic',
  'Acidity & Gastric',
  'Allergy & Cold',
  'Vitamins & Supplements',
  'Diabetes Care',
  'BP & Cardiac',
  'Pain Relief',
  'Hydration & Digestive',
  'General',
];

export function AddMedicineModal({ open, onClose }) {
  const { addMedicine } = useStore();
  const [form, setForm] = useState({
    name: '',
    salt: '',
    manufacturer: '',
    packSize: 'Strip of 10 tablets',
    batchNo: '',
    expiry: '12/2028',
    gstPercent: '12',
    mrp: '',
    category: 'Fever & Pain',
    symptoms: '',
    stockQty: '25',
    rxRequired: false,
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.salt.trim()) {
      setError('Medicine Name and Salt/Composition are required.');
      return;
    }
    if (!form.mrp || Number(form.mrp) <= 0) {
      setError('Enter a valid MRP in ₹.');
      return;
    }
    addMedicine(form);
    setForm({
      name: '',
      salt: '',
      manufacturer: '',
      packSize: 'Strip of 10 tablets',
      batchNo: '',
      expiry: '12/2028',
      gstPercent: '12',
      mrp: '',
      category: 'Fever & Pain',
      symptoms: '',
      stockQty: '25',
      rxRequired: false,
    });
    setError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add New Medicine"
      subtitle="Immediately appears in the Customer live search catalog."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Medicine Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Zerodol-SP"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Manufacturer</label>
            <input
              type="text"
              value={form.manufacturer}
              onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
              placeholder="e.g. Ipca Labs"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Salt / Composition *
          </label>
          <input
            type="text"
            value={form.salt}
            onChange={(e) => setForm({ ...form, salt: e.target.value })}
            placeholder="e.g. Aceclofenac (100mg) + Paracetamol (325mg) + Serratiopeptidase"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">MRP (₹) *</label>
            <input
              type="number"
              step="0.01"
              min="1"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              placeholder="128"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Initial Stock</label>
            <input
              type="number"
              min="0"
              value={form.stockQty}
              onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none tabular-nums"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-xs font-bold text-slate-700">Pack Size</label>
            <input
              type="text"
              value={form.packSize}
              onChange={(e) => setForm({ ...form, packSize: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Batch No.</label>
            <input
              type="text"
              value={form.batchNo}
              onChange={(e) => setForm({ ...form, batchNo: e.target.value })}
              placeholder="ZR-2041"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Expiry</label>
            <input
              type="text"
              value={form.expiry}
              onChange={(e) => setForm({ ...form, expiry: e.target.value })}
              placeholder="12/2028"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">GST %</label>
            <select
              value={form.gstPercent}
              onChange={(e) => setForm({ ...form, gstPercent: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Symptoms (comma separated)
            </label>
            <input
              type="text"
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              placeholder="pain, swelling, fever"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
          <input
            type="checkbox"
            checked={form.rxRequired}
            onChange={(e) => setForm({ ...form, rxRequired: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          Prescription Required (Show <span className="text-rose-700 font-bold">Rx</span> tag instead of OTC)
        </label>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </button>
        </div>
      </form>
    </Modal>
  );
}
