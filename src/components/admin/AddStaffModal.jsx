import React, { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useStore } from '../../context/StoreContext';

const EMPTY_FORM = {
  name: '',
  role: 'Counter Chemist',
  qualification: 'D.Pharm',
  regNo: '',
  experience: '3',
  phone: '',
  whatsapp: '',
  counter: 'Counter #1 — Prescription Desk',
  languages: 'Hindi, English',
  specializations: 'Prescription Verification, Generic Substitutes',
  shiftLabel: 'Morning & Evening',
  shiftTiming: '9:30 AM – 6:30 PM',
  weeklySchedule: 'Mon–Sat: 9:30 AM – 6:30 PM',
  bio: '',
  status: 'on_duty',
  isPharmacist: false,
};

export function AddStaffModal({ open, onClose, staffMember = null }) {
  const { addStaff, updateStaff } = useStore();
  const isEdit = Boolean(staffMember);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (staffMember) {
      setForm({
        name: staffMember.name || '',
        role: staffMember.role || 'Counter Chemist',
        qualification: staffMember.qualification || '',
        regNo: staffMember.regNo || '',
        experience: String(staffMember.experience ?? ''),
        phone: staffMember.phone || '',
        whatsapp: staffMember.whatsapp || staffMember.phone || '',
        counter: staffMember.counter || '',
        languages: Array.isArray(staffMember.languages)
          ? staffMember.languages.join(', ')
          : staffMember.languages || '',
        specializations: Array.isArray(staffMember.specializations)
          ? staffMember.specializations.join(', ')
          : staffMember.specializations || '',
        shiftLabel: staffMember.shiftLabel || 'Morning & Evening',
        shiftTiming: staffMember.shiftTiming || '',
        weeklySchedule: staffMember.weeklySchedule || '',
        bio: staffMember.bio || '',
        status: staffMember.status || 'on_duty',
        isPharmacist: Boolean(staffMember.isPharmacist),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [open, staffMember]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Full Name is required.');
      return;
    }
    const rawWa = (form.whatsapp || form.phone || '').replace(/\D/g, '');
    const normalizedWa = rawWa.length === 10 ? `91${rawWa}` : rawWa;

    if (isEdit) {
      updateStaff(
        staffMember.id,
        {
          ...form,
          whatsapp: normalizedWa || staffMember.whatsapp,
          experience: Number(form.experience) || 0,
        },
        `${form.name.trim()} profile updated live`
      );
    } else {
      addStaff({
        ...form,
        whatsapp: normalizedWa,
        experience: Number(form.experience) || 0,
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit Profile — ${staffMember.name}` : 'Add Staff Member'}
      subtitle="Changes sync live to Our Chemists & Store Staff Today, Profile Modal, and Billing dropdown."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Identity */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Amit Kulkarni"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Role / Title</label>
            <input
              type="text"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="Head Registered Pharmacist"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Phone & WhatsApp */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXXXXXXX"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">WhatsApp Number</label>
            <input
              type="tel"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="9198XXXXXXXX"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Qualification, Reg No, Experience */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Qualification</label>
            <input
              type="text"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              placeholder="B.Pharm / D.Pharm / B.Com"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Registration No.</label>
            <input
              type="text"
              value={form.regNo}
              onChange={(e) => setForm({ ...form, regNo: e.target.value })}
              placeholder="e.g. MHPC-XXXXX"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Experience (Years)
            </label>
            <input
              type="number"
              min="0"
              max="60"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="8"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Counter & Languages */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Counter / Desk</label>
            <input
              type="text"
              value={form.counter}
              onChange={(e) => setForm({ ...form, counter: e.target.value })}
              placeholder="Counter #1 — Prescription Desk"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Languages <span className="font-normal text-slate-400">(comma separated)</span>
            </label>
            <input
              type="text"
              value={form.languages}
              onChange={(e) => setForm({ ...form, languages: e.target.value })}
              placeholder="Hindi, English, Marathi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Specialization */}
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Specialization / Focus Areas{' '}
            <span className="font-normal text-slate-400">(comma separated)</span>
          </label>
          <input
            type="text"
            value={form.specializations}
            onChange={(e) => setForm({ ...form, specializations: e.target.value })}
            placeholder="Prescription Verification, Chronic Care Refills, Generic Substitutes"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Shifts & Status */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Shift Type</label>
            <select
              value={form.shiftLabel}
              onChange={(e) => setForm({ ...form, shiftLabel: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="Morning Shift">Morning Shift</option>
              <option value="Evening Shift">Evening Shift</option>
              <option value="Morning & Evening">Morning &amp; Evening</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Today&apos;s Shift</label>
            <input
              type="text"
              value={form.shiftTiming}
              onChange={(e) => setForm({ ...form, shiftTiming: e.target.value })}
              placeholder="9:00 AM – 5:00 PM"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Duty Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="on_duty">On Duty Now</option>
              <option value="on_break">On Break</option>
              <option value="evening_shift">Evening Shift</option>
              <option value="off_duty">Off Duty</option>
            </select>
          </div>
        </div>

        {/* Weekly Schedule */}
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">Weekly Schedule</label>
          <input
            type="text"
            value={form.weeklySchedule}
            onChange={(e) => setForm({ ...form, weeklySchedule: e.target.value })}
            placeholder="Mon–Sat: 9:00 AM – 5:00 PM • Sun: Off"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Short Bio */}
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Short Bio / Verification Note
          </label>
          <textarea
            rows={2}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="e.g. Verified Pharmacist — Authorized to dispense Schedule H prescriptions."
            className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-teal-50/70 px-3 py-2.5 text-xs font-semibold text-teal-900 ring-1 ring-teal-200/80">
          <input
            type="checkbox"
            checked={form.isPharmacist}
            onChange={(e) => setForm({ ...form, isPharmacist: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          Licensed Pharmacist (can appear as &ldquo;On Counter Now&rdquo; in Ask Pharmacist)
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
            {isEdit ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {isEdit ? 'Save Profile Changes' : 'Add Staff Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
