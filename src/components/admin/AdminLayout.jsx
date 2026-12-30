import React, { useState } from 'react';
import {
  LayoutDashboard,
  Pill,
  Receipt,
  Stethoscope,
  Users,
  MessageSquareText,
  RotateCcw,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { Modal } from '../common/Modal';
import { OverviewTab } from './OverviewTab';
import { InventoryTab } from './InventoryTab';
import { BillingTab } from './BillingTab';
import { DoctorControlTab } from './DoctorControlTab';
import { StaffControlTab } from './StaffControlTab';
import { InquiriesTab } from './InquiriesTab';

export function AdminLayout() {
  const { adminTab, setAdminTab, setActiveView, logoutAdmin, stats, resetDemoData } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const navItems = [
    {
      id: 'overview',
      label: 'Overview Stats',
      shortLabel: 'Overview',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'inventory',
      label: 'Medicine Inventory',
      shortLabel: 'Inventory',
      icon: Pill,
      badge:
        stats.lowStockMeds + stats.outOfStockMeds > 0
          ? { value: stats.lowStockMeds + stats.outOfStockMeds, tone: 'amber' }
          : null,
    },
    {
      id: 'billing',
      label: 'Billing & Invoices',
      shortLabel: 'Billing',
      icon: Receipt,
      badge: { value: stats.totalInvoices, tone: 'teal' },
    },
    {
      id: 'doctors',
      label: 'Doctor OPD Control',
      shortLabel: 'Doctors',
      icon: Stethoscope,
      badge: { value: `${stats.doctorsSitting} live`, tone: 'emerald' },
    },
    {
      id: 'staff',
      label: 'Chemists & Staff',
      shortLabel: 'Staff',
      icon: Users,
      badge: { value: `${stats.staffOnDuty} on`, tone: 'emerald' },
    },
    {
      id: 'inquiries',
      label: 'Inquiries & Bookings',
      shortLabel: 'Inquiries',
      icon: MessageSquareText,
      badge:
        stats.pendingInquiries > 0
          ? { value: stats.pendingInquiries, tone: 'red' }
          : null,
    },
  ];

  const handleSelectTab = (id) => {
    setAdminTab(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-5 rounded-xl bg-[#F0FDFA] p-3 ring-1 ring-teal-200/80">
          <div className="flex items-center gap-2 text-xs font-extrabold text-teal-900">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            <span>Store Admin Panel</span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-teal-700">
            Every change syncs live to the {STORE_CONFIG.shortName} Customer View.
          </p>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = adminTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  active
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-teal-100' : 'text-slate-400'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : item.badge.tone === 'red'
                        ? 'bg-red-100 text-red-700'
                        : item.badge.tone === 'emerald'
                        ? 'bg-emerald-100 text-emerald-700'
                        : item.badge.tone === 'teal'
                        ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.badge.value}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => {
            setActiveView('customer');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-3 py-2.5 text-xs font-bold text-teal-800 transition hover:bg-teal-50"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Preview Customer View
        </button>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  const currentTabMeta = navItems.find((n) => n.id === adminTab) || navItems[0];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block lg:min-h-[calc(100vh-4rem)]">
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            {renderSidebarContent()}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/45"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 h-full w-72 bg-white shadow-2xl animate-slide-in-left">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-extrabold text-slate-900">Admin Navigation</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="h-[calc(100%-3.5rem)] overflow-y-auto">
                {renderSidebarContent()}
              </div>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {/* Top Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  {currentTabMeta.label}
                </h1>
                <p className="truncate text-xs font-medium text-slate-500">
                  {STORE_CONFIG.brandName} • Changes reflect immediately for patients
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-bold text-rose-700 shadow-sm whitespace-nowrap transition hover:border-rose-300 hover:bg-rose-50"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Logout</span>
            </button>

            {/* Mobile quick tab pills */}
            <div className="flex w-full items-center gap-1.5 overflow-x-auto no-scrollbar lg:hidden">
              {navItems.map((item) => {
                const active = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAdminTab(item.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-teal-700 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tab View */}
          {adminTab === 'overview' && <OverviewTab />}
          {adminTab === 'inventory' && <InventoryTab />}
          {adminTab === 'billing' && <BillingTab />}
          {adminTab === 'doctors' && <DoctorControlTab />}
          {adminTab === 'staff' && <StaffControlTab />}
          {adminTab === 'inquiries' && <InquiriesTab />}
        </main>
      </div>

      {/* Confirm Reset Modal */}
      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Demo Data?"
        subtitle="This will restore all seed medicines, staff, invoices, doctors, inquiries, bookings, and reservations."
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Any custom edits, generated bills, new staff, or inquiries you created in this browser
            will be replaced with the fresh pitch dataset.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setConfirmResetOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Everything
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
