import React from 'react';
import {
  Activity,
  ArrowLeft,
  LayoutDashboard,
  Lock,
  MessageCircleQuestion,
  ShoppingBag,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { getStoreOpenStatus } from '../../utils/helpers';

export function Navbar() {
  const { activeView, setActiveView, isAdminAuthenticated, openAdminPortal, stats, openQuickAsk } =
    useStore();
  const openStatus = getStoreOpenStatus();

  const jumpTo = (id) => {
    if (activeView !== 'customer') {
      setActiveView('customer');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            setActiveView('customer');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-teal-500 text-white shadow-sm shadow-teal-700/20">
            <Activity className="h-5 w-5" strokeWidth={2.5} />
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                openStatus.isOpen ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              title={openStatus.label}
            />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                {STORE_CONFIG.brandName}
              </span>
              <span className="hidden rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-700 ring-1 ring-teal-200 sm:inline-flex">
                Demo
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              {STORE_CONFIG.city.includes('X') ? 'Pharmacy & Polyclinic' : STORE_CONFIG.city} •{' '}
              {openStatus.isOpen ? 'Open Now' : openStatus.label}
            </p>
          </div>
        </button>

        {/* Customer Nav Anchors (Desktop) */}
        {activeView === 'customer' && (
          <nav className="hidden items-center gap-0.5 lg:flex">
            <button
              type="button"
              onClick={() => jumpTo('medicines')}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 xl:px-3 xl:text-sm"
            >
              Medicines
            </button>
            <button
              type="button"
              onClick={() => jumpTo('doctors')}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 xl:px-3 xl:text-sm"
            >
              Doctors OPD
            </button>
            <button
              type="button"
              onClick={() => jumpTo('ask-pharmacist')}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 xl:px-3 xl:text-sm"
            >
              Ask Rx
            </button>
            <button
              type="button"
              onClick={() => jumpTo('invoices')}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 xl:px-3 xl:text-sm"
            >
              Invoices
            </button>
            <button
              type="button"
              onClick={() => jumpTo('staff')}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 xl:px-3 xl:text-sm"
            >
              Our Staff
            </button>
            <button
              type="button"
              onClick={() => jumpTo('lab-tests')}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 xl:px-3 xl:text-sm"
            >
              Lab Tests
            </button>
          </nav>
        )}

        {/* Right Actions: Auth-aware Admin Navigation */}
        <div className="flex items-center gap-2">
          {activeView === 'customer' && (
            <button
              type="button"
              onClick={() => openQuickAsk('')}
              className="hidden items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 md:inline-flex xl:hidden"
            >
              <MessageCircleQuestion className="h-4 w-4" />
              Ask Rx
            </button>
          )}

          {isAdminAuthenticated ? (
            <div
              className="inline-flex items-center rounded-full bg-slate-100 p-1 ring-1 ring-slate-200/80"
              role="tablist"
              aria-label="Switch View"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'customer'}
                onClick={() => {
                  setActiveView('customer');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition sm:px-3.5 ${
                  activeView === 'customer'
                    ? 'bg-white text-teal-800 shadow-sm ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">View Storefront</span>
                <span className="sm:hidden">Storefront</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'admin'}
                onClick={() => {
                  setActiveView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition sm:px-3.5 ${
                  activeView === 'admin'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Admin Dashboard</span>
                <span className="sm:hidden">Admin</span>
                {stats.pendingInquiries > 0 && activeView !== 'admin' && (
                  <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white tabular-nums">
                    {stats.pendingInquiries}
                  </span>
                )}
              </button>
            </div>
          ) : activeView === 'admin_login' ? (
            <button
              type="button"
              onClick={() => {
                setActiveView('customer');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 whitespace-nowrap transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Back to Storefront</span>
              <span className="sm:hidden">Storefront</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                openAdminPortal();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm whitespace-nowrap transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
            >
              <Lock className="h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span>Admin Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
