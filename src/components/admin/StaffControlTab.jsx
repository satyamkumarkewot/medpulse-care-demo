import React, { useState } from 'react';
import {
  Plus,
  ShieldCheck,
  Clock,
  Save,
  Pencil,
  MapPin,
  PhoneCall,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StaffDutyBadge } from '../common/StatusBadge';
import { AddStaffModal } from './AddStaffModal';

const STATUS_OPTIONS = [
  { key: 'on_duty', label: 'On Duty Now', activeClass: 'bg-emerald-600 text-white shadow-sm' },
  { key: 'on_break', label: 'On Break', activeClass: 'bg-amber-500 text-white shadow-sm' },
  { key: 'evening_shift', label: 'Evening Shift', activeClass: 'bg-teal-600 text-white shadow-sm' },
  { key: 'off_duty', label: 'Off Duty', activeClass: 'bg-red-600 text-white shadow-sm' },
];

export function StaffControlTab() {
  const { staff, updateStaff } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [editingShiftId, setEditingShiftId] = useState(null);
  const [timingDraft, setTimingDraft] = useState('');
  const [labelDraft, setLabelDraft] = useState('');

  const openAdd = () => {
    setEditingMember(null);
    setModalOpen(true);
  };

  const openEditProfile = (member) => {
    setEditingMember(member);
    setModalOpen(true);
  };

  const beginShiftEdit = (member) => {
    setEditingShiftId(member.id);
    setTimingDraft(member.shiftTiming);
    setLabelDraft(member.shiftLabel);
  };

  const saveTiming = (id) => {
    updateStaff(
      id,
      { shiftTiming: timingDraft.trim() || '9:00 AM – 6:00 PM', shiftLabel: labelDraft },
      'Staff shift timing updated live'
    );
    setEditingShiftId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            Live Counter Roster ({staff.length} Staff Members)
          </h2>
          <p className="text-xs text-slate-500">
            Updates reflect immediately in Customer Staff Directory, Profile Modals &amp; Ask
            Pharmacist banner.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {staff.map((member) => {
          const isEditingShift = editingShiftId === member.id;
          return (
            <div
              key={member.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${member.accent} text-base font-extrabold text-white`}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{member.name}</h3>
                    <p className="text-xs font-medium text-slate-500">
                      {member.role}
                      {member.qualification ? ` • ${member.qualification}` : ''}
                      {Number(member.experience) > 0 ? ` • ${member.experience} yrs` : ''}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {member.regNo && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 ring-1 ring-teal-200">
                          <ShieldCheck className="h-3 w-3" />
                          {member.regNo}
                        </span>
                      )}
                      {member.counter && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          <MapPin className="h-3 w-3 text-teal-600" />
                          {member.counter}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StaffDutyBadge status={member.status} />
                  <button
                    type="button"
                    onClick={() => openEditProfile(member)}
                    className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-[#F0FDFA] px-2.5 py-1 text-[11px] font-bold text-teal-800 transition hover:bg-teal-100"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit Full Profile
                  </button>
                </div>
              </div>

              {member.phone && (
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                  <PhoneCall className="h-3.5 w-3.5 text-emerald-600" />
                  {member.phone}
                </p>
              )}

              {/* 1-Click Duty Status Toggles */}
              <div className="mt-3.5 border-t border-slate-100 pt-3.5">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  1-Click Duty Status
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:grid-cols-4">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        updateStaff(member.id, { status: opt.key }, `${member.name}: ${opt.label}`)
                      }
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                        member.status === opt.key
                          ? opt.activeClass
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shift Timings */}
              <div className="mt-3.5 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                {isEditingShift ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <select
                        value={labelDraft}
                        onChange={(e) => setLabelDraft(e.target.value)}
                        className="rounded-lg border border-teal-400 bg-white px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                      >
                        <option value="Morning Shift">Morning Shift</option>
                        <option value="Evening Shift">Evening Shift</option>
                        <option value="Morning & Evening">Morning &amp; Evening</option>
                      </select>
                      <input
                        type="text"
                        value={timingDraft}
                        onChange={(e) => setTimingDraft(e.target.value)}
                        className="rounded-lg border border-teal-400 bg-white px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingShiftId(null)}
                        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveTiming(member.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        <Save className="h-3 w-3" />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      <strong>{member.shiftLabel}:</strong> {member.shiftTiming}
                    </span>
                    <button
                      type="button"
                      onClick={() => beginShiftEdit(member)}
                      className="text-xs font-bold text-teal-700 hover:underline"
                    >
                      Quick Shift Edit
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <AddStaffModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        staffMember={editingMember}
      />
    </div>
  );
}
