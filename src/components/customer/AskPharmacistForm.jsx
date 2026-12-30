import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileImage,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { SAMPLE_RX_DATA_URL } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl, handleDemoWhatsAppClick } from '../../utils/helpers';

export function AskPharmacistForm({ initialQuery = '', compact = false, onSubmitted }) {
  const { createInquiry, addToast } = useStore();
  const fileRef = useRef(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [query, setQuery] = useState(initialQuery);
  const [rxImage, setRxImage] = useState(null);
  const [rxFileName, setRxFileName] = useState('');
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 1.8 * 1024 * 1024) {
      setError('Please keep the prescription photo under 1.8 MB for this browser demo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRxImage(String(reader.result));
      setRxFileName(file.name);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const useSampleRx = () => {
    setRxImage(SAMPLE_RX_DATA_URL);
    setRxFileName('dr-deshmukh-rx-demo.svg');
    if (!query.trim()) {
      setQuery('Ye prescription ki sabhi medicines abhi available hain kya?');
    }
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    if (!query.trim() && !rxImage) {
      setError('Type a medicine name or upload a prescription photo.');
      return;
    }
    const ticket = createInquiry({
      customerName,
      phone,
      query: query.trim() || 'Checking availability for uploaded prescription.',
      rxImage,
      rxFileName,
      source: 'ask_pharmacist',
    });
    setSubmittedTicket(ticket);
    setCustomerName('');
    setPhone('');
    setQuery('');
    setRxImage(null);
    setRxFileName('');
    if (fileRef.current) fileRef.current.value = '';
    onSubmitted?.(ticket);
  };

  if (submittedTicket) {
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-center animate-fade-in-up">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Inquiry Ticket Created
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
            {submittedTicket.id}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Sent live to our counter! Switch to <strong>Store Admin → Inquiries</strong> to reply
            and watch this ticket update in real time.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <a
            href={buildWhatsAppUrl(
              `Hi ${STORE_CONFIG.brandName}, Inquiry Ticket ${submittedTicket.id}:\n${submittedTicket.query}\nName: ${submittedTicket.customerName}`
            )}
            onClick={(e) =>
              handleDemoWhatsAppClick(e, STORE_CONFIG.whatsappNumber, addToast, 'WhatsApp')
            }
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Also Ask on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSubmittedTicket(null)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Ask Another Medicine
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-3.5' : 'space-y-4'}>
      <div className={`grid grid-cols-1 gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700">Your Name *</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Sneha Kulkarni"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700">
            Phone / WhatsApp *
          </label>
          <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
            <span className="border-r border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-500">
              +91
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError('');
              }}
              placeholder="98XXXXXXXX"
              className="w-full px-3 py-2.5 text-sm focus:outline-none tabular-nums"
            />
          </div>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-700">Medicine Name / Query *</label>
          <span className="text-[11px] font-medium text-teal-700 italic">
            &ldquo;Ye medicine abhi available hai kya?&rdquo;
          </span>
        </div>
        <textarea
          rows={compact ? 3 : 3}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setError('');
          }}
          placeholder="Type any medicine name, strength, or strip quantity — even if not listed in our catalog..."
          className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
      </div>

      {/* Upload Prescription Photo */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-700">
            Upload Prescription Photo <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          {!rxImage && (
            <button
              type="button"
              onClick={useSampleRx}
              className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 ring-1 ring-teal-200 transition hover:bg-teal-100"
            >
              <Sparkles className="h-3 w-3" />
              Use Sample Rx (Demo)
            </button>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {rxImage ? (
          <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-[#F0FDFA] p-2.5">
            <img
              src={rxImage}
              alt="Prescription preview"
              className="h-16 w-14 shrink-0 rounded-lg border border-teal-200 bg-white object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1 text-xs font-bold text-teal-900">
                <FileImage className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{rxFileName || 'prescription-photo'}</span>
              </p>
              <p className="text-[11px] text-teal-700">Attached — visible to Store Admin</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRxImage(null);
                setRxFileName('');
                if (fileRef.current) fileRef.current.value = '';
              }}
              className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50"
              aria-label="Remove prescription"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-teal-400 hover:bg-[#F0FDFA] hover:text-teal-800"
          >
            <Camera className="h-4 w-4 text-teal-600" />
            <span>Tap to attach prescription photo (JPG / PNG)</span>
          </button>
        )}
      </div>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
        <button
          type="submit"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Send className="h-4 w-4" />
          Check Availability
        </button>
        <a
          href={buildWhatsAppUrl(
            `Hi ${STORE_CONFIG.brandName}, ${query.trim() || 'Ye medicine abhi available hai kya?'}${
              customerName ? ` — ${customerName}` : ''
            }`
          )}
          onClick={(e) =>
            handleDemoWhatsAppClick(e, STORE_CONFIG.whatsappNumber, addToast, 'WhatsApp')
          }
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
        >
          <MessageCircle className="h-4 w-4 text-emerald-600" />
          WhatsApp
        </a>
      </div>
    </form>
  );
}
