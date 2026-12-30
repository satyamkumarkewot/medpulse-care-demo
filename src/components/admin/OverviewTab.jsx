import React from 'react';
import {
  Pill,
  AlertTriangle,
  Stethoscope,
  Users,
  MessageSquareText,
  CalendarCheck2,
  ArrowRight,
  IndianRupee,
  Receipt,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  DoctorStatusBadge,
  StockBadge,
  InquiryStatusBadge,
  StaffDutyBadge,
} from '../common/StatusBadge';
import { formatINR, formatINRStrict, timeAgo } from '../../utils/helpers';

export function OverviewTab() {
  const { stats, medicines, doctors, staff, inquiries, setAdminTab, incrementDoctorToken } =
    useStore();

  const kpis = [
    {
      label: "Today's Revenue",
      value: formatINRStrict(stats.todayRevenue),
      sub: `Bills ${formatINR(stats.totalSalesToday)} • Online ${formatINR(stats.onlinePaymentsToday)}`,
      icon: IndianRupee,
      tone: 'teal',
      target: 'billing',
    },
    {
      label: 'In-Stock Medicines',
      value: `${stats.inStockMeds} / ${stats.totalMedicines}`,
      sub: `${stats.lowStockMeds} low • ${stats.outOfStockMeds} out of stock`,
      icon: Pill,
      tone: 'emerald',
      target: 'inventory',
    },
    {
      label: 'Low / Out-of-Stock Alerts',
      value: stats.lowStockMeds + stats.outOfStockMeds,
      sub: 'Needs restock or toggle',
      icon: AlertTriangle,
      tone: 'amber',
      target: 'inventory',
    },
    {
      label: 'Doctors Sitting Now',
      value: `${stats.doctorsSitting} / ${stats.totalDoctors}`,
      sub: 'Active OPD cabins right now',
      icon: Stethoscope,
      tone: 'sky',
      target: 'doctors',
    },
    {
      label: 'Chemists On Duty',
      value: `${stats.staffOnDuty} / ${stats.totalStaff}`,
      sub: 'Live counter staffing',
      icon: Users,
      tone: 'indigo',
      target: 'staff',
    },
    {
      label: 'Pending Inquiries',
      value: stats.pendingInquiries,
      sub: `${stats.todayBookings} OPD bookings today`,
      icon: MessageSquareText,
      tone: stats.pendingInquiries > 0 ? 'red' : 'emerald',
      target: 'inquiries',
    },
  ];

  const toneStyles = {
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    sky: 'bg-sky-50 text-sky-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };

  const alertMeds = medicines.filter((m) => m.status !== 'in_stock').slice(0, 5);
  const pendingInqs = inquiries.filter((i) => i.status === 'pending');

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => setAdminTab(kpi.target)}
              className="group flex items-start justify-between rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/90 transition hover:shadow-md hover:ring-teal-300"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums sm:text-3xl">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">{kpi.sub}</p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${toneStyles[kpi.tone]}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Action Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pending Inquiries Queue */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900">
              Pending Customer Inquiries ({pendingInqs.length})
            </h2>
            <button
              type="button"
              onClick={() => setAdminTab('inquiries')}
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
            >
              Manage All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {pendingInqs.length === 0 ? (
            <p className="py-8 text-center text-xs font-medium text-slate-500">
              All customer inquiries have been replied to!
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {pendingInqs.slice(0, 4).map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-xl bg-amber-50/50 p-3 ring-1 ring-amber-200/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {inq.id} • {inq.customerName}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {timeAgo(inq.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{inq.query}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <InquiryStatusBadge status={inq.status} />
                    <button
                      type="button"
                      onClick={() => setAdminTab('inquiries')}
                      className="text-xs font-bold text-teal-700 hover:underline"
                    >
                      Quick Reply →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low / Out of Stock Alerts */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900">
              Low &amp; Out-of-Stock Watchlist
            </h2>
            <button
              type="button"
              onClick={() => setAdminTab('inventory')}
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
            >
              Open Inventory
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {alertMeds.map((med) => (
              <div key={med.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{med.name}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    Batch {med.batchNo} • Exp {med.expiry}
                  </p>
                </div>
                <StockBadge status={med.status} qty={med.stockQty} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Duty + Doctor Queue Quick Strip */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900">Chemists &amp; Staff On Duty</h2>
            <button
              type="button"
              onClick={() => setAdminTab('staff')}
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
            >
              Manage Roster
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {staff.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{m.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{m.role}</p>
                </div>
                <StaffDutyBadge status={m.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900">Live OPD Queue Controls</h2>
            <button
              type="button"
              onClick={() => setAdminTab('doctors')}
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
            >
              Edit Timings
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {doctors
              .filter((d) => d.status !== 'on_leave')
              .slice(0, 4)
              .map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/80"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">{doc.name}</p>
                    <div className="mt-1">
                      <DoctorStatusBadge status={doc.status} nextShiftLabel={doc.nextShiftLabel} />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-bold text-slate-600 tabular-nums">
                      #{doc.currentToken}
                    </span>
                    <button
                      type="button"
                      onClick={() => incrementDoctorToken(doc.id, 1)}
                      className="rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-teal-800"
                    >
                      +1 Next
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Revenue CTA Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-teal-800 to-teal-700 px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <CalendarCheck2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold">
              Today&apos;s Revenue: {formatINRStrict(stats.todayRevenue)} (Pharmacy{' '}
              {formatINR(stats.totalSalesToday)} • Online OPD &amp; Lab{' '}
              {formatINR(stats.onlinePaymentsToday)})
            </p>
            <p className="text-xs text-teal-100">
              {stats.paidBookingsCount} paid OPD token(s) &amp; {stats.labOrdersCount} lab
              order(s) synced live from checkout.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAdminTab('billing')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-50"
        >
          <Receipt className="h-3.5 w-3.5" />
          New GST Bill
        </button>
      </div>
    </div>
  );
}
