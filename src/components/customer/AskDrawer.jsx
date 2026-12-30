import React from 'react';
import { MessageCircleQuestion, X, UserCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AskPharmacistForm } from './AskPharmacistForm';

export function AskDrawer() {
  const {
    activeView,
    askDrawerOpen,
    setAskDrawerOpen,
    askPrefill,
    openQuickAsk,
    activeCounterStaff,
  } = useStore();

  if (activeView !== 'customer') return null;

  return (
    <>
      {/* Floating Action Button */}
      {!askDrawerOpen && (
        <button
          type="button"
          onClick={() => openQuickAsk('')}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-teal-900/25 ring-2 ring-white transition hover:scale-[1.03] hover:bg-teal-800 active:scale-95"
          aria-label="Ask Pharmacist"
        >
          <MessageCircleQuestion className="h-5 w-5 shrink-0" />
          <span className="hidden sm:inline">Ask Pharmacist</span>
          <span className="sm:hidden">Ask Rx</span>
        </button>
      )}

      {/* Slide-over Drawer */}
      {askDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            onClick={() => setAskDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right">
            <div className="flex items-start justify-between gap-3 border-b border-teal-100 bg-[#F0FDFA] px-5 py-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Quick Ask Pharmacist
                </h3>
                <p className="text-xs font-medium text-teal-800">
                  &ldquo;Ye medicine abhi available hai kya?&rdquo; — Reply in ~5 min
                </p>
                {activeCounterStaff && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse-soft" />
                    <UserCheck className="h-3 w-3" />
                    On Counter: {activeCounterStaff.name}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAskDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-800"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <AskPharmacistForm initialQuery={askPrefill} compact />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
