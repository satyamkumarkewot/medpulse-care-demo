import React, { useMemo, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DoctorCard } from './DoctorCard';
import { BookTokenModal } from './BookTokenModal';

const SHIFT_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'sitting_now', label: 'Sitting Now' },
  { key: 'morning', label: 'Morning Shift' },
  { key: 'evening', label: 'Evening Shift' },
];

export function DoctorSchedule() {
  const { doctors, stats } = useStore();
  const [shiftFilter, setShiftFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [bookingDoc, setBookingDoc] = useState(null);

  const specialties = useMemo(() => {
    const set = new Set(doctors.map((d) => d.specialty));
    return ['All', ...Array.from(set)];
  }, [doctors]);

  const filtered = useMemo(() => {
    return doctors.filter((doc) => {
      if (specialtyFilter !== 'All' && doc.specialty !== specialtyFilter) return false;
      if (shiftFilter === 'sitting_now') return doc.status === 'sitting_now';
      if (shiftFilter === 'morning') return doc.shifts.includes('morning');
      if (shiftFilter === 'evening') return doc.shifts.includes('evening');
      return true;
    });
  }, [doctors, shiftFilter, specialtyFilter]);

  return (
    <section
      id="doctors"
      className="scroll-mt-20 border-y border-slate-200/80 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Stethoscope className="h-3.5 w-3.5" />
              Live Polyclinic Roster
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Doctors Sitting Today &amp; Live OPD Status
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Real-time queue numbers synced with the reception desk — skip the waiting room.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
            {stats.doctorsSitting} of {stats.totalDoctors} Doctors Sitting Right Now
          </div>
        </div>

        {/* Filters */}
        <div className="relative z-20 mt-6 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter doctors by shift">
              {SHIFT_FILTERS.map((f) => {
                const active = shiftFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setShiftFilter(f.key)}
                    className={`min-h-[40px] cursor-pointer select-none touch-manipulation rounded-full px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-teal-700 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter doctors by specialty">
              {specialties.map((spec) => {
                const active = specialtyFilter === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSpecialtyFilter(spec)}
                    className={`min-h-[40px] cursor-pointer select-none touch-manipulation rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:text-teal-800'
                    }`}
                  >
                    {spec}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <p className="font-semibold text-slate-600 tabular-nums">
              Showing {filtered.length} {filtered.length === 1 ? 'doctor' : 'doctors'}
              {shiftFilter !== 'all' || specialtyFilter !== 'All' ? (
                <span className="font-normal text-slate-400">
                  {' '}
                  of {doctors.length}
                </span>
              ) : null}
            </p>
            {(shiftFilter !== 'all' || specialtyFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setShiftFilter('all');
                  setSpecialtyFilter('All');
                }}
                className="cursor-pointer touch-manipulation font-bold text-teal-700 hover:text-teal-900 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <p className="text-sm font-bold text-slate-700">
              No doctors match this shift &amp; specialty filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setShiftFilter('all');
                setSpecialtyFilter('All');
              }}
              className="mt-3 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800"
            >
              Show All Doctors
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} onBook={setBookingDoc} />
            ))}
          </div>
        )}
      </div>

      <BookTokenModal doctor={bookingDoc} onClose={() => setBookingDoc(null)} />
    </section>
  );
}
