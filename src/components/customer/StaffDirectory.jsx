import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  Clock,
  MapPin,
  PhoneCall,
  ArrowRight,
  Award,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StaffDutyBadge } from '../common/StatusBadge';
import { ChemistProfileModal } from './ChemistProfileModal';

export function StaffDirectory() {
  const { staff, stats } = useStore();
  const [selectedChemistId, setSelectedChemistId] = useState(null);

  // Pull live member object so status toggles in Admin update the open modal immediately
  const selectedChemist = staff.find((s) => s.id === selectedChemistId) || null;

  return (
    <section
      id="staff"
      className="scroll-mt-20 border-t border-slate-200/80 bg-slate-50 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Users className="h-3.5 w-3.5" />
              On-Duty Directory
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Our Chemists &amp; Store Staff Today
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tap any profile to check qualifications, shift schedule, call, WhatsApp, or send a
              direct message.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
            {stats.staffOnDuty} of {stats.totalStaff} Staff On Duty Now
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((member) => (
            <article
              key={member.id}
              onClick={() => setSelectedChemistId(member.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedChemistId(member.id);
                }
              }}
              className={`group flex cursor-pointer flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 transition focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                member.status === 'on_duty'
                  ? 'ring-emerald-200 hover:shadow-md hover:ring-emerald-300'
                  : 'ring-slate-200/90 hover:shadow-md hover:ring-teal-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${member.accent} text-sm font-extrabold text-white shadow-sm`}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900 group-hover:text-teal-800">
                      {member.name}
                    </h3>
                    <p className="text-xs font-medium leading-snug text-slate-500">
                      {member.role}
                    </p>
                  </div>
                </div>
                <StaffDutyBadge status={member.status} />
              </div>

              <div className="mt-3.5 flex-1 space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {member.qualification && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {member.qualification}
                    </span>
                  )}
                  {member.regNo && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-inset ring-teal-200">
                      <ShieldCheck className="h-3 w-3 shrink-0" />
                      {member.regNo}
                    </span>
                  )}
                  {Number(member.experience) > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Award className="h-3 w-3 text-amber-500" />
                      {member.experience} yrs
                    </span>
                  )}
                </div>

                {member.counter && (
                  <p className="flex items-center gap-1.5 font-medium text-slate-700">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                    <span className="truncate">{member.counter}</span>
                  </p>
                )}

                <p className="flex items-start gap-1.5 text-[11px] font-medium text-slate-500">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>
                    <strong className="text-slate-700">{member.shiftLabel}:</strong>{' '}
                    {member.shiftTiming}
                  </span>
                </p>

                {member.phone && (
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                    <PhoneCall className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    {member.phone}
                  </p>
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedChemistId(member.id);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F0FDFA] px-3 py-2.5 text-xs font-bold text-teal-800 ring-1 ring-teal-200 transition group-hover:bg-teal-700 group-hover:text-white group-hover:ring-teal-700"
                >
                  View Profile &amp; Contact
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ChemistProfileModal
        chemist={selectedChemist}
        onClose={() => setSelectedChemistId(null)}
      />
    </section>
  );
}
