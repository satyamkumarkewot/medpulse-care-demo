import React, { useState } from 'react';
import {
  MessageCircleQuestion,
  Clock,
  FileImage,
  MessageCircle,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AskPharmacistForm } from './AskPharmacistForm';
import { InquiryStatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { STORE_CONFIG } from '../../config/storeConfig';
import { buildWhatsAppUrl, handleDemoWhatsAppClick, timeAgo } from '../../utils/helpers';

export function AskPharmacist() {
  const { inquiries, activeCounterStaff, addToast } = useStore();
  const [previewRx, setPreviewRx] = useState(null);

  return (
    <section
      id="ask-pharmacist"
      className="scroll-mt-20 bg-gradient-to-b from-[#F0FDFA]/70 to-slate-50 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Form */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <MessageCircleQuestion className="h-3.5 w-3.5" />
              Direct Counter Chat
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Ask Our Pharmacist Online
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              <em>&ldquo;Ye medicine abhi available hai kya?&rdquo;</em> — Type any medicine or
              upload a photo of your doctor&apos;s prescription to get a live ticket ID and fast
              counter confirmation.
            </p>

            {/* Live On-Counter Chemist Indicator */}
            {activeCounterStaff && (
              <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
                <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  On Counter Now: <strong>{activeCounterStaff.name}</strong> —{' '}
                  {activeCounterStaff.role}
                </span>
              </div>
            )}

            <div className="mt-5 rounded-2xl bg-white p-5 shadow-md shadow-teal-900/5 ring-1 ring-teal-100 sm:p-6">
              <AskPharmacistForm />
            </div>
          </div>

          {/* Right: Live Inquiry Ticket Tracker */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Live Inquiry Ticket Tracker
                </h3>
                <p className="text-xs text-slate-500">
                  Updates live when the store owner replies in Admin View
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-teal-700 ring-1 ring-teal-200">
                <Sparkles className="h-3 w-3" />
                {inquiries.length} Tickets
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {inquiries.slice(0, 5).map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90 transition hover:ring-teal-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-extrabold text-slate-800 tabular-nums">
                        {inq.id}
                      </span>
                      <span className="text-xs font-bold text-slate-700">{inq.customerName}</span>
                      {inq.assignedChemist && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 ring-1 ring-teal-200">
                          <UserCheck className="h-3 w-3" />
                          To: {inq.assignedChemist}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                      <Clock className="h-3 w-3" />
                      {timeAgo(inq.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{inq.query}</p>

                  {inq.rxImage && (
                    <button
                      type="button"
                      onClick={() => setPreviewRx(inq)}
                      className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 ring-1 ring-slate-200 transition hover:bg-teal-50"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      View Attached Prescription ({inq.rxFileName || 'Rx Photo'})
                    </button>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <InquiryStatusBadge status={inq.status} />
                    <a
                      href={buildWhatsAppUrl(
                        `Hi ${STORE_CONFIG.brandName}, following up on ticket ${inq.id}: ${inq.query}`
                      )}
                      onClick={(e) =>
                        handleDemoWhatsAppClick(e, STORE_CONFIG.whatsappNumber, addToast, 'WhatsApp')
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Follow-up
                    </a>
                  </div>

                  {inq.replyNote && (
                    <div className="mt-2.5 rounded-xl bg-[#F0FDFA] px-3 py-2 text-xs text-teal-900 ring-1 ring-teal-200/80">
                      <span className="font-bold">Pharmacist Reply:</span> {inq.replyNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Rx Lightbox */}
      <Modal
        open={Boolean(previewRx)}
        onClose={() => setPreviewRx(null)}
        title={`Prescription — ${previewRx?.id || ''}`}
        subtitle={`Uploaded by ${previewRx?.customerName || ''}`}
        maxWidth="max-w-md"
      >
        {previewRx?.rxImage && (
          <img
            src={previewRx.rxImage}
            alt="Prescription"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
          />
        )}
      </Modal>
    </section>
  );
}
