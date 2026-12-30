import { STORE_CONFIG } from '../config/storeConfig';

export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: STORE_CONFIG.currencyCode || 'INR',
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
  }).format(num);
};

export const formatINRStrict = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: STORE_CONFIG.currencyCode || 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatShortTime = (isoString) => {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
};

export const formatDateTimeIST = (isoString) => {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
};

export const formatShortDateIST = (isoString) => {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
};

export const timeAgo = (isoString) => {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
};

export const getRemainingHoldText = (expiresAt) => {
  if (!expiresAt) return '';
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const totalMins = Math.ceil(diffMs / 60000);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
};

export const getStoreOpenStatus = () => {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const { morning, evening } = STORE_CONFIG.workingHours;

  const mOpen = morning.open * 60 + (morning.openMin || 0);
  const mClose = morning.close * 60 + (morning.closeMin || 0);
  const eOpen = evening.open * 60 + (evening.openMin || 0);
  const eClose = evening.close * 60 + (evening.closeMin || 0);

  if (currentMins >= mOpen && currentMins < mClose) {
    return { isOpen: true, label: 'Open Now • Morning Shift', nextNote: `Closes at 2:00 PM` };
  }
  if (currentMins >= eOpen && currentMins < eClose) {
    return { isOpen: true, label: 'Open Now • Evening Shift', nextNote: `Closes at 10:30 PM` };
  }
  if (currentMins < mOpen) {
    return { isOpen: false, label: 'Closed • Opens 8:30 AM', nextNote: '24×7 Emergency on call' };
  }
  if (currentMins >= mClose && currentMins < eOpen) {
    return { isOpen: false, label: 'Afternoon Break', nextNote: 'Reopens at 4:30 PM' };
  }
  return { isOpen: false, label: 'Closed • Opens 8:30 AM', nextNote: '24×7 Emergency on call' };
};

export const isMaskedDemoPhone = (phone) => {
  const s = String(phone || '').trim();
  return !s || /[xX]/.test(s);
};

export const formatMaskedPhone = (phone) => {
  const raw = String(phone || STORE_CONFIG.phoneDisplay).trim();
  if (raw.startsWith('+')) return raw;
  if (raw.startsWith('91') && raw.length >= 12) return `+91 ${raw.slice(2)}`;
  return `+91 ${raw}`;
};

export const handleDemoWhatsAppClick = (e, targetPhone, addToast, contextLabel = 'WhatsApp') => {
  const phoneToCheck = targetPhone || STORE_CONFIG.whatsappNumber;
  if (isMaskedDemoPhone(phoneToCheck)) {
    e?.preventDefault();
    addToast?.(`Demo Mode: ${contextLabel} ${formatMaskedPhone(phoneToCheck)}`, 'info');
    return true;
  }
  return false;
};

export const buildWhatsAppUrl = (message, customPhone) => {
  const target = customPhone || STORE_CONFIG.whatsappNumber;
  if (isMaskedDemoPhone(target)) return '#demo-whatsapp';
  const raw = String(target).replace(/\D/g, '');
  const normalized = raw.length === 10 ? `91${raw}` : raw;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
};

export const getSlotOptions = (doctor, shiftKey) => {
  if (shiftKey === 'morning') {
    return ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM'];
  }
  if (doctor?.specialty === 'Orthopedics' || doctor?.specialty === 'ENT') {
    return ['6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM'];
  }
  return ['5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM'];
};

export const deriveStatusFromQty = (qty) => {
  if (qty <= 0) return 'out_of_stock';
  if (qty <= 5) return 'low_stock';
  return 'in_stock';
};

/**
 * Shared case-insensitive medicine matcher used by BOTH the Hero autocomplete
 * dropdown and the Medicine Catalog grid. Matches trimmed query (and tokens)
 * against name, salt/composition, manufacturer, category, symptoms, and uses.
 */
export const matchesMedicineQuery = (medicine, rawQuery) => {
  const q = String(rawQuery || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) return true;

  const haystack = [
    medicine.name,
    medicine.salt,
    medicine.composition,
    medicine.manufacturer,
    medicine.category,
    ...(Array.isArray(medicine.symptoms) ? medicine.symptoms : []),
    ...(Array.isArray(medicine.uses) ? medicine.uses : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (haystack.includes(q)) return true;
  const tokens = q.split(' ').filter(Boolean);
  return tokens.every((tok) => haystack.includes(tok));
};

/**
 * Returns up to `limit` autocomplete suggestions, appending related in-stock
 * same-salt substitutes when a matched medicine is out of stock.
 */
export const getMedicineSuggestions = (medicines, rawQuery, limit = 6) => {
  const q = String(rawQuery || '').trim();
  if (!q) return [];

  const direct = medicines.filter((m) => matchesMedicineQuery(m, q));
  const seen = new Set(direct.map((m) => m.id));
  const results = direct.map((m) => ({ medicine: m, isSubstitute: false }));

  // Append related same-salt alternatives for any out-of-stock direct match
  for (const med of direct) {
    if (results.length >= limit) break;
    if (med.status === 'out_of_stock' && med.saltKey) {
      const alts = medicines.filter(
        (alt) => !seen.has(alt.id) && alt.saltKey === med.saltKey && alt.status !== 'out_of_stock'
      );
      for (const alt of alts) {
        if (results.length >= limit) break;
        seen.add(alt.id);
        results.push({ medicine: alt, isSubstitute: true });
      }
    }
  }

  return results.slice(0, limit);
};

/**
 * Computes Indian GST-inclusive Pharmacy Tax Invoice breakdown from line items.
 * Indian pharmacy MRPs are GST-inclusive, so taxable value = netTotal / (1 + gst/100).
 */
export const calculateInvoiceTotals = (items = []) => {
  let subtotal = 0;
  let totalDiscount = 0;
  let taxableAmount = 0;
  let gstTotal = 0;
  let grandTotal = 0;

  const computedItems = items.map((item) => {
    const qty = Math.max(1, Number(item.qty) || 1);
    const mrp = Math.max(0, Number(item.mrp) || 0);
    const discPct = Math.min(100, Math.max(0, Number(item.discountPercent) || 0));
    const gstPct = Math.max(0, Number(item.gstPercent) || 0);

    const lineGross = qty * mrp;
    const lineDisc = lineGross * (discPct / 100);
    const netTotal = lineGross - lineDisc;
    const lineTaxable = netTotal / (1 + gstPct / 100);
    const lineGst = netTotal - lineTaxable;

    subtotal += lineGross;
    totalDiscount += lineDisc;
    taxableAmount += lineTaxable;
    gstTotal += lineGst;
    grandTotal += netTotal;

    return {
      ...item,
      qty,
      mrp: Number(mrp.toFixed(2)),
      discountPercent: discPct,
      gstPercent: gstPct,
      netTotal: Number(netTotal.toFixed(2)),
    };
  });

  return {
    items: computedItems,
    subtotal: Number(subtotal.toFixed(2)),
    totalDiscount: Number(totalDiscount.toFixed(2)),
    taxableAmount: Number(taxableAmount.toFixed(2)),
    gstTotal: Number(gstTotal.toFixed(2)),
    cgst: Number((gstTotal / 2).toFixed(2)),
    sgst: Number((gstTotal / 2).toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
};

/**
 * Prints only the targeted portal document ('token' or 'invoice').
 * Waits 150ms so mobile browsers (Chrome Android / Safari iOS) finish
 * painting the portal before opening Save-as-PDF / Print dialog, and cleans
 * up on `afterprint` rather than a short timer that could blank the preview.
 */
let activePrintCleanup = null;
let activePrintTimer = null;

export const printDocument = (mode) => {
  if (activePrintTimer) {
    clearTimeout(activePrintTimer);
    activePrintTimer = null;
  }
  if (activePrintCleanup) {
    window.removeEventListener('afterprint', activePrintCleanup);
    activePrintCleanup = null;
  }

  document.body.setAttribute('data-print-mode', mode);

  const cleanup = () => {
    document.body.removeAttribute('data-print-mode');
    window.removeEventListener('afterprint', cleanup);
    if (activePrintCleanup === cleanup) activePrintCleanup = null;
  };
  activePrintCleanup = cleanup;
  window.addEventListener('afterprint', cleanup);

  activePrintTimer = setTimeout(() => {
    activePrintTimer = null;
    window.print();
  }, 150);
};

/**
 * Generates and downloads a crisp PNG OPD Token Pass using native HTML5 Canvas.
 */
export const downloadTokenCardPng = (booking) => {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 4;
  roundRect(ctx, 24, 24, 712, 472, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f766e';
  roundRectTop(ctx, 24, 24, 712, 110, 20);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(STORE_CONFIG.brandName, 56, 72);

  ctx.fillStyle = '#ccfbf1';
  ctx.font = '16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('OPD APPOINTMENT TOKEN PASS', 56, 102);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(booking.id, 704, 72);
  ctx.font = '14px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#99f6e4';
  ctx.fillText(new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' }), 704, 100);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f0fdfa';
  ctx.strokeStyle = '#99f6e4';
  ctx.lineWidth = 2;
  roundRect(ctx, 56, 162, 190, 150, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f766e';
  ctx.font = 'bold 14px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOKEN NUMBER', 151, 198);
  ctx.font = 'bold 68px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`#${booking.tokenNumber}`, 151, 268);
  ctx.font = '13px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#115e59';
  ctx.fillText('CONFIRMED', 151, 296);
  ctx.textAlign = 'left';

  const drawRow = (label, value, y) => {
    ctx.fillStyle = '#64748b';
    ctx.font = '13px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(label, 276, y);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 19px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(value, 276, y + 25);
  };

  drawRow('DOCTOR', `${booking.doctorName} (${booking.specialty})`, 184);
  drawRow('PATIENT NAME', `${booking.patientName}${booking.patientAge ? ` • ${booking.patientAge} yrs` : ''}`, 244);
  drawRow('SHIFT & TIME SLOT', `${booking.shift} • ${booking.slot}`, 304);

  ctx.strokeStyle = '#e2e8f0';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 362);
  ctx.lineTo(704, 362);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#334155';
  ctx.font = '15px "Plus Jakarta Sans", Arial, sans-serif';
  const payLabel =
    booking.paymentStatus === 'paid'
      ? `Paid (${booking.paymentMethod || 'UPI'}${booking.transactionId ? ` • ${booking.transactionId}` : ''})`
      : 'Pay at Clinic';
  ctx.fillText(
    `Mobile: +91 ${booking.phone}   •   Fee: ${formatINR(booking.fee)} (${payLabel})`,
    56,
    400
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '13px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`${STORE_CONFIG.addressLine1}, ${STORE_CONFIG.addressLine2}`, 56, 434);
  ctx.fillText(`Helpdesk: ${STORE_CONFIG.phoneDisplay}   •   Please arrive 10 mins before your slot.`, 56, 460);

  const link = document.createElement('a');
  link.download = `${STORE_CONFIG.shortName}-Token-${booking.tokenNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const generateTxnId = () => {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 8999);
  return `TXN-${year}-${suffix}`;
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function roundRectTop(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
