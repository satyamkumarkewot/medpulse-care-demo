import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  FileImage,
  MessageCircle,
  BookmarkCheck,
  CalendarCheck2,
  MessageSquareText,
  UserCheck,
  FlaskConical,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  BookingStatusBadge,
  InquiryStatusBadge,
  PaymentStatusBadge,
} from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import {
  buildWhatsAppUrl,
  formatINR,
  getRemainingHoldText,
  handleDemoWhatsAppClick,
  timeAgo,
} from '../../utils/helpers';

export function InquiriesTab() {
  const {
    inquiries,
    bookings,
    reservations,
    labOrders,
    replyInquiry,
    updateBookingStatus,
    updateReservationStatus,
    updateLabOrderStatus,
    addToast,
  } = useStore();

  const [subTab, setSubTab] = useState('inquiries'); // 'inquiries' | 'bookings' | 'lab' | 'reservations'
  const [rxLightbox, setRxLightbox] = useState(null);
  const [subNoteDraft, setSubNoteDraft] = useState({});

  const pendingInqCount = inquiries.filter((i) => i.status === 'pending').length;
  const activeResCount = reservations.filter((r) => r.status === 'active').length;

  const quickReply = (inq, status) => {
    const custom = subNoteDraft[inq.id]?.trim();
    let note = custom;
    if (!note) {
      if (status === 'available_pickup') {
        note = 'Available at counter — kept ready for pickup. Show this ticket ID at billing.';
      } else if (status === 'available_evening') {
        note = 'Not on shelf right now, stock arriving by 5:30 PM today. We will hold it for you.';
      } else {
        note =
          'Currently out of stock. Exact same-salt generic substitute is available at lower MRP — visit counter or reply on WhatsApp.';
      }
    }
    replyInquiry(inq.id, status, note);
    setSubNoteDraft((prev) => ({ ...prev, [inq.id]: '' }));
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('inquiries')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            subTab === 'inquiries'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <MessageSquareText className="h-4 w-4" />
          Medicine Inquiries
          {pendingInqCount > 0 && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                subTab === 'inquiries' ? 'bg-white/25 text-white' : 'bg-red-100 text-red-700'
              }`}
            >
              {pendingInqCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setSubTab('bookings')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            subTab === 'bookings'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <CalendarCheck2 className="h-4 w-4" />
          OPD Token Bookings ({bookings.length})
        </button>

        <button
          type="button"
          onClick={() => setSubTab('lab')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            subTab === 'lab'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <FlaskConical className="h-4 w-4" />
          Lab Orders ({labOrders.length})
        </button>

        <button
          type="button"
          onClick={() => setSubTab('reservations')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            subTab === 'reservations'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <BookmarkCheck className="h-4 w-4" />
          Pickup Holds ({activeResCount} active)
        </button>
      </div>

      {/* 1. Medicine Inquiries */}
      {subTab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-extrabold text-slate-800 tabular-nums">
                      {inq.id}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{inq.customerName}</span>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      +91 {inq.phone}
                    </span>
                    {inq.assignedChemist && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-teal-200">
                        <UserCheck className="h-3.5 w-3.5" />
                        Assigned To: {inq.assignedChemist}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">• {timeAgo(inq.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{inq.query}</p>
                </div>
                <InquiryStatusBadge status={inq.status} />
              </div>

              {inq.rxImage && (
                <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 ring-1 ring-slate-200/80 max-w-md">
                  <button
                    type="button"
                    onClick={() => setRxLightbox(inq)}
                    className="group relative shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white"
                  >
                    <img
                      src={inq.rxImage}
                      alt="Rx Thumbnail"
                      className="h-16 w-14 object-cover transition group-hover:scale-105"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                      <FileImage className="h-3.5 w-3.5 text-teal-600" />
                      Prescription Attached
                    </p>
                    <button
                      type="button"
                      onClick={() => setRxLightbox(inq)}
                      className="mt-0.5 text-xs font-bold text-teal-700 hover:underline"
                    >
                      Click to enlarge preview
                    </button>
                  </div>
                </div>
              )}

              {inq.replyNote && (
                <div className="mt-3 rounded-xl bg-[#F0FDFA] px-3.5 py-2.5 text-xs text-teal-900 ring-1 ring-teal-200">
                  <strong>Sent Reply:</strong> {inq.replyNote}
                </div>
              )}

              {/* Quick reply note + 1-click reply buttons */}
              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3.5">
                <input
                  type="text"
                  value={subNoteDraft[inq.id] || ''}
                  onChange={(e) =>
                    setSubNoteDraft((prev) => ({ ...prev, [inq.id]: e.target.value }))
                  }
                  placeholder="Optional custom note / substitute suggestion before clicking reply..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => quickReply(inq, 'available_pickup')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Available — Ready for Pickup
                  </button>
                  <button
                    type="button"
                    onClick={() => quickReply(inq, 'available_evening')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-amber-600"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Available by Evening
                  </button>
                  <button
                    type="button"
                    onClick={() => quickReply(inq, 'out_of_stock')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Out of Stock (Suggest Substitute)
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${inq.customerName}, regarding your inquiry ${inq.id}: ${
                        inq.replyNote || 'we have checked the availability for your medicine.'
                      }`,
                      inq.phone
                    )}
                    onClick={(e) =>
                      handleDemoWhatsAppClick(e, inq.phone, addToast, 'WhatsApp Patient')
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp Patient
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. OPD Bookings */}
      {subTab === 'bookings' && (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Token</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Doctor &amp; Slot</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <span className="inline-flex h-9 w-12 items-center justify-center rounded-xl bg-[#F0FDFA] text-sm font-extrabold text-teal-900 ring-1 ring-teal-200 tabular-nums">
                        #{b.tokenNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">
                        {b.patientName}
                        {b.patientAge ? ` (${b.patientAge}y)` : ''}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        +91 {b.phone} {b.complaint ? `• ${b.complaint}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{b.doctorName}</p>
                      <p className="text-xs text-slate-500">
                        {b.shift} • {b.slot}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900 tabular-nums">
                      {formatINR(b.fee)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <PaymentStatusBadge
                          status={b.paymentStatus}
                          method={b.paymentMethod}
                          counterLabel="Pay at Clinic"
                        />
                        {b.transactionId && (
                          <p className="text-[10px] font-semibold text-slate-400 tabular-nums">
                            {b.transactionId}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {b.status === 'confirmed' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'completed')}
                            className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'cancelled')}
                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'confirmed')}
                          className="text-xs font-semibold text-slate-400 hover:text-teal-700"
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Lab Package Orders */}
      {subTab === 'lab' && (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90">
          {labOrders.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              No lab package orders yet. Try paying for a package from the Customer View!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {labOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-md bg-teal-50 px-2 py-0.5 text-xs font-extrabold text-teal-800 ring-1 ring-teal-200 tabular-nums">
                          {order.id}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{order.patientName}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          +91 {order.phone} • {timeAgo(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{order.packageName}</p>
                        <p className="text-xs text-slate-500">
                          {order.testsCount} tests • {order.sampleType}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 tabular-nums">
                        {formatINR(order.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <PaymentStatusBadge
                            status={order.paymentStatus}
                            method={order.paymentMethod}
                          />
                          {order.transactionId && (
                            <p className="text-[10px] font-semibold text-slate-400 tabular-nums">
                              {order.transactionId}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                            order.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : order.status === 'sample_collected'
                              ? 'bg-teal-50 text-teal-800 ring-teal-200'
                              : 'bg-amber-50 text-amber-800 ring-amber-200'
                          }`}
                        >
                          {order.status === 'completed'
                            ? 'Report Ready'
                            : order.status === 'sample_collected'
                            ? 'Sample Collected'
                            : 'Scheduled'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {order.status === 'scheduled' && (
                          <button
                            type="button"
                            onClick={() => updateLabOrderStatus(order.id, 'sample_collected')}
                            className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                          >
                            Mark Collected
                          </button>
                        )}
                        {order.status === 'sample_collected' && (
                          <button
                            type="button"
                            onClick={() => updateLabOrderStatus(order.id, 'completed')}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. Pickup Reservations */}
      {subTab === 'reservations' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reservations.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-extrabold text-teal-800 ring-1 ring-teal-200 tabular-nums">
                    {res.id}
                  </span>
                  <h4 className="mt-2 text-sm font-bold text-slate-900">
                    {res.medicineName} × {res.qty}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {res.customerName} • +91 {res.phone}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    res.status === 'active'
                      ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                      : res.status === 'picked_up'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {res.status === 'active'
                    ? getRemainingHoldText(res.expiresAt)
                    : res.status === 'picked_up'
                    ? 'Picked Up'
                    : 'Hold Released'}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                    {formatINR(res.totalPrice)}
                  </span>
                  <PaymentStatusBadge
                    status={res.paymentStatus}
                    method={res.paymentMethod}
                    counterLabel="Pay at Counter"
                  />
                  {res.transactionId && (
                    <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                      {res.transactionId}
                    </span>
                  )}
                </div>
                {res.status === 'active' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateReservationStatus(res.id, 'picked_up')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Mark Picked Up
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReservationStatus(res.id, 'released')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Release Hold
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rx Lightbox */}
      <Modal
        open={Boolean(rxLightbox)}
        onClose={() => setRxLightbox(null)}
        title={`Prescription — ${rxLightbox?.id || ''}`}
        subtitle={`Uploaded by ${rxLightbox?.customerName || ''} (+91 ${rxLightbox?.phone || ''})`}
        maxWidth="max-w-lg"
      >
        {rxLightbox?.rxImage && (
          <img
            src={rxLightbox.rxImage}
            alt="Customer prescription"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
          />
        )}
      </Modal>
    </div>
  );
}
