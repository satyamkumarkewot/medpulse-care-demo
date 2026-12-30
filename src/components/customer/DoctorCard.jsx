import React from 'react';
import {
  Clock,
  CalendarPlus,
  DoorOpen,
  Award,
  Users,
  Timer,
} from 'lucide-react';
import { formatINR } from '../../utils/helpers';
import { DoctorStatusBadge } from '../common/StatusBadge';

export function DoctorCard({ doctor, onBook }) {
  const isSitting = doctor.status === 'sitting_now';
  const isOnLeave = doctor.status === 'on_leave';
  const estWait = isSitting ? Math.max(5, doctor.avgMinutesPerPatient * 2) : null;

  return (
    <article
      className={`flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 transition ${
        isOnLeave
          ? 'opacity-80 ring-slate-200 bg-slate-50/50'
          : isSitting
          ? 'ring-emerald-200 hover:shadow-md hover:ring-emerald-300'
          : 'ring-slate-200/90 hover:shadow-md hover:ring-teal-200'
      }`}
    >
      {/* Top: Avatar + Info + Status */}
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${doctor.accent} text-lg font-extrabold text-white shadow-sm`}
        >
          {doctor.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-snug">{doctor.name}</h3>
              <p className="text-xs font-medium text-slate-500">{doctor.qualification}</p>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-inset ring-teal-200">
              {doctor.specialty}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Award className="h-3.5 w-3.5 text-slate-400" />
              {doctor.experience} yrs exp
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <DoorOpen className="h-3.5 w-3.5 text-slate-400" />
              {doctor.room}
            </span>
          </div>
        </div>
      </div>

      {/* Status + Live Queue Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-100">
        <DoctorStatusBadge status={doctor.status} nextShiftLabel={doctor.nextShiftLabel} />
        {!isOnLeave && (
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-slate-800 tabular-nums">
              <Users className="h-3.5 w-3.5 text-teal-600" />
              Current Token:{' '}
              <span className="rounded bg-white px-1.5 py-0.5 text-teal-800 ring-1 ring-teal-200">
                #{doctor.currentToken || 0}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Shift Timings */}
      <div className="mt-3.5 space-y-1.5 text-xs text-slate-600 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            Morning Shift
          </span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {doctor.morningTiming}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-teal-600" />
            Evening Shift
          </span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {doctor.eveningTiming}
          </span>
        </div>
        {estWait && (
          <div className="flex items-center gap-1.5 pt-1 text-[11px] font-semibold text-emerald-700">
            <Timer className="h-3.5 w-3.5" />
            Est. wait for next walk-in: ~{estWait} mins
          </div>
        )}
      </div>

      {/* Footer: Fee & Book Token */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Consultation Fee
          </p>
          <p className="text-lg font-extrabold text-slate-900 tabular-nums">
            {formatINR(doctor.fee)}
          </p>
        </div>

        <button
          type="button"
          disabled={isOnLeave}
          onClick={() => onBook(doctor)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition ${
            isOnLeave
              ? 'cursor-not-allowed bg-slate-200 text-slate-500 shadow-none'
              : 'bg-teal-700 text-white hover:bg-teal-800'
          }`}
        >
          <CalendarPlus className="h-4 w-4" />
          {isOnLeave ? 'Unavailable Today' : 'Book OPD Token'}
        </button>
      </div>
    </article>
  );
}
