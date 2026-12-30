import React, { useState } from 'react';
import { Plus, Minus, Save, Clock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DoctorStatusBadge } from '../common/StatusBadge';
import { formatINR } from '../../utils/helpers';

export function DoctorControlTab() {
  const { doctors, updateDoctor, incrementDoctorToken, addToast } = useStore();
  const [editingDocId, setEditingDocId] = useState(null);
  const [morningDraft, setMorningDraft] = useState('');
  const [eveningDraft, setEveningDraft] = useState('');

  const beginEdit = (doc) => {
    setEditingDocId(doc.id);
    setMorningDraft(doc.morningTiming);
    setEveningDraft(doc.eveningTiming);
  };

  const saveTimings = (docId) => {
    updateDoctor(docId, {
      morningTiming: morningDraft.trim() || '—',
      eveningTiming: eveningDraft.trim() || '—',
    });
    setEditingDocId(null);
    addToast('Doctor timings updated live');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {doctors.map((doc) => {
          const isEditing = editingDocId === doc.id;
          return (
            <div
              key={doc.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${doc.accent} text-base font-extrabold text-white`}
                  >
                    {doc.initials}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{doc.name}</h3>
                    <p className="text-xs font-medium text-slate-500">
                      {doc.specialty} • {doc.room} • {formatINR(doc.fee)}
                    </p>
                  </div>
                </div>
                <DoctorStatusBadge status={doc.status} nextShiftLabel={doc.nextShiftLabel} />
              </div>

              {/* Controls Row */}
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                {/* Status Dropdown */}
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Live OPD Status
                  </label>
                  <select
                    value={doc.status}
                    onChange={(e) => {
                      updateDoctor(doc.id, { status: e.target.value });
                      addToast(`${doc.name} status updated`);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="sitting_now">🟢 Sitting Now</option>
                    <option value="on_break">🟡 On Break</option>
                    <option value="next_shift">🟠 Next Shift ({doc.nextShiftLabel})</option>
                    <option value="on_leave">🔴 On Leave Today</option>
                  </select>
                </div>

                {/* Live Queue Token Stepper */}
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Live Queue Token
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => incrementDoctorToken(doc.id, -1)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      aria-label="Decrement token"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <div className="flex h-9 min-w-16 items-center justify-center rounded-xl bg-[#F0FDFA] px-3 text-sm font-extrabold text-teal-900 ring-1 ring-teal-200 tabular-nums">
                      #{doc.currentToken}
                    </div>
                    <button
                      type="button"
                      onClick={() => incrementDoctorToken(doc.id, 1)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-teal-700 px-3 text-xs font-bold text-white transition hover:bg-teal-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Next Token
                    </button>
                  </div>
                </div>
              </div>

              {/* Editable Timings */}
              <div className="mt-4 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                {isEditing ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                          Morning Shift
                        </label>
                        <input
                          type="text"
                          value={morningDraft}
                          onChange={(e) => setMorningDraft(e.target.value)}
                          className="w-full rounded-lg border border-teal-400 bg-white px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                          Evening Shift
                        </label>
                        <input
                          type="text"
                          value={eveningDraft}
                          onChange={(e) => setEveningDraft(e.target.value)}
                          className="w-full rounded-lg border border-teal-400 bg-white px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingDocId(null)}
                        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveTimings(doc.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        <Save className="h-3 w-3" />
                        Save Timings
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                        <strong>AM:</strong> {doc.morningTiming}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-teal-600" />
                        <strong>PM:</strong> {doc.eveningTiming}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => beginEdit(doc)}
                      className="text-xs font-bold text-teal-700 hover:underline"
                    >
                      Edit Timings
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
