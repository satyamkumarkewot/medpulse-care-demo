import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORE_CONFIG } from '../config/storeConfig';
import {
  SEED_BOOKINGS,
  SEED_DOCTORS,
  SEED_INQUIRIES,
  SEED_INVOICES,
  SEED_LAB_ORDERS,
  SEED_MEDICINES,
  SEED_PAYMENTS,
  SEED_RESERVATIONS,
  SEED_STAFF,
} from '../data/seedData';
import { calculateInvoiceTotals, deriveStatusFromQty } from '../utils/helpers';

const StoreContext = createContext(null);
const STORAGE_KEY = STORE_CONFIG.demo.storageKey;
const ADMIN_AUTH_KEY = 'medpulse_admin_auth';
const ADMIN_VIEW_KEY = 'medpulse_admin_view';

export const ADMIN_DEMO_EMAIL = 'admin@medpulse.in';
export const ADMIN_DEMO_PASSWORD = 'admin123';

const readAdminSession = () => {
  try {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
};

const readInitialView = () => {
  try {
    if (sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true') {
      return sessionStorage.getItem(ADMIN_VIEW_KEY) === 'admin' ? 'admin' : 'customer';
    }
  } catch {
    // ignore
  }
  return 'customer';
};

const getInitialSeed = () => ({
  medicines: SEED_MEDICINES,
  doctors: SEED_DOCTORS,
  staff: SEED_STAFF,
  invoices: SEED_INVOICES,
  inquiries: SEED_INQUIRIES,
  bookings: SEED_BOOKINGS,
  reservations: SEED_RESERVATIONS,
  labOrders: SEED_LAB_ORDERS,
  payments: SEED_PAYMENTS,
  updatedAt: new Date().toISOString(),
});

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialSeed();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.medicines) || !Array.isArray(parsed.doctors)) {
      return getInitialSeed();
    }
    return {
      medicines: parsed.medicines,
      doctors: parsed.doctors,
      staff: Array.isArray(parsed.staff) ? parsed.staff : SEED_STAFF,
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : SEED_INVOICES,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : SEED_INQUIRIES,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : SEED_BOOKINGS,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : SEED_RESERVATIONS,
      labOrders: Array.isArray(parsed.labOrders) ? parsed.labOrders : SEED_LAB_ORDERS,
      payments: Array.isArray(parsed.payments) ? parsed.payments : SEED_PAYMENTS,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return getInitialSeed();
  }
};

const STAFF_ACCENTS = [
  'from-teal-700 to-emerald-600',
  'from-cyan-700 to-teal-600',
  'from-sky-700 to-indigo-600',
  'from-emerald-700 to-teal-600',
  'from-indigo-700 to-cyan-600',
];

export function StoreProvider({ children }) {
  const [data, setData] = useState(loadState);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(readAdminSession);
  const [activeView, setActiveViewState] = useState(readInitialView); // 'customer' | 'admin_login' | 'admin'
  // 'overview' | 'inventory' | 'billing' | 'doctors' | 'staff' | 'inquiries'
  const [adminTab, setAdminTab] = useState('overview');
  const [askDrawerOpen, setAskDrawerOpen] = useState(false);
  const [askPrefill, setAskPrefill] = useState('');
  const [toasts, setToasts] = useState([]);

  const setActiveView = useCallback(
    (nextView) => {
      if (nextView === 'admin' && !isAdminAuthenticated) {
        setActiveViewState('admin_login');
        return;
      }
      if (nextView === 'admin_login' && isAdminAuthenticated) {
        setActiveViewState('admin');
        try {
          sessionStorage.setItem(ADMIN_VIEW_KEY, 'admin');
        } catch {
          // ignore
        }
        return;
      }
      setActiveViewState(nextView);
      if (isAdminAuthenticated && (nextView === 'admin' || nextView === 'customer')) {
        try {
          sessionStorage.setItem(ADMIN_VIEW_KEY, nextView);
        } catch {
          // ignore
        }
      }
    },
    [isAdminAuthenticated]
  );

  const openAdminPortal = useCallback(() => {
    setActiveView(isAdminAuthenticated ? 'admin' : 'admin_login');
  }, [isAdminAuthenticated, setActiveView]);

  // Persist to localStorage on every data change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      addToast('Storage limit reached. Try uploading a smaller photo.', 'error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Cross-tab real-time sync so two browser tabs stay live too
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed?.medicines && parsed?.doctors) {
            setData({
              medicines: parsed.medicines,
              doctors: parsed.doctors,
              staff: Array.isArray(parsed.staff) ? parsed.staff : SEED_STAFF,
              invoices: Array.isArray(parsed.invoices) ? parsed.invoices : SEED_INVOICES,
              inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : SEED_INQUIRIES,
              bookings: Array.isArray(parsed.bookings) ? parsed.bookings : SEED_BOOKINGS,
              reservations: Array.isArray(parsed.reservations) ? parsed.reservations : SEED_RESERVATIONS,
              labOrders: Array.isArray(parsed.labOrders) ? parsed.labOrders : SEED_LAB_ORDERS,
              payments: Array.isArray(parsed.payments) ? parsed.payments : SEED_PAYMENTS,
              updatedAt: parsed.updatedAt || new Date().toISOString(),
            });
          }
        } catch {
          // ignore malformed event
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateData = useCallback((updater) => {
    setData((prev) => {
      const next = updater(prev);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  }, []);

  // ---- Medicine Actions ----
  const setMedicineStatus = useCallback(
    (medId, nextStatus) => {
      updateData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) => {
          if (m.id !== medId) return m;
          let nextQty = m.stockQty;
          if (nextStatus === 'out_of_stock') nextQty = 0;
          if (nextStatus === 'low_stock' && (nextQty === 0 || nextQty > 5)) nextQty = 3;
          if (nextStatus === 'in_stock' && nextQty <= 5) nextQty = 20;
          return { ...m, status: nextStatus, stockQty: nextQty };
        }),
      }));
      const labels = { in_stock: 'In Stock', low_stock: 'Low Stock', out_of_stock: 'Out of Stock' };
      addToast(`Stock marked as ${labels[nextStatus]}`);
    },
    [updateData, addToast]
  );

  const adjustMedicineQty = useCallback(
    (medId, delta) => {
      updateData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) => {
          if (m.id !== medId) return m;
          const nextQty = Math.max(0, m.stockQty + delta);
          return { ...m, stockQty: nextQty, status: deriveStatusFromQty(nextQty) };
        }),
      }));
    },
    [updateData]
  );

  const updateMedicinePrice = useCallback(
    (medId, newMrp) => {
      const parsed = Number(newMrp);
      if (Number.isNaN(parsed) || parsed <= 0) return;
      updateData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) => (m.id === medId ? { ...m, mrp: parsed } : m)),
      }));
      addToast('Medicine MRP updated');
    },
    [updateData, addToast]
  );

  const addMedicine = useCallback(
    (payload) => {
      const qty = Math.max(0, Number(payload.stockQty) || 0);
      const saltClean = payload.salt.trim();
      const saltKey =
        payload.saltKey?.trim() ||
        saltClean
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 32);

      const newMed = {
        id: `med-${Date.now()}`,
        name: payload.name.trim(),
        saltKey,
        salt: saltClean,
        manufacturer: payload.manufacturer?.trim() || 'Generic / Local Supply',
        packSize: payload.packSize?.trim() || 'Strip of 10 tablets',
        batchNo: payload.batchNo?.trim().toUpperCase() || `BT-${Math.floor(1000 + Math.random() * 8999)}`,
        expiry: payload.expiry?.trim() || '12/2027',
        gstPercent: Number(payload.gstPercent) || 12,
        mrp: Number(payload.mrp) || 0,
        rxRequired: Boolean(payload.rxRequired),
        category: payload.category || 'General',
        symptoms: (payload.symptoms || '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
        stockQty: qty,
        status: payload.status || deriveStatusFromQty(qty),
        reservedQty: 0,
      };
      updateData((prev) => ({
        ...prev,
        medicines: [newMed, ...prev.medicines],
      }));
      addToast(`${newMed.name} added to inventory`);
      return newMed;
    },
    [updateData, addToast]
  );

  const getSubstitutes = useCallback(
    (medicine) => {
      if (!medicine) return [];
      return data.medicines.filter(
        (m) => m.id !== medicine.id && m.saltKey === medicine.saltKey && m.status !== 'out_of_stock'
      );
    },
    [data.medicines]
  );

  const buildInitials = (nameClean) => {
  const parts = String(nameClean || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return String(nameClean || 'ST').slice(0, 2).toUpperCase();
};

const normalizeList = (val) => {
  if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
  return String(val || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

// ---- Staff / Chemists Actions ----
  const updateStaff = useCallback(
    (staffId, patch, toastMessage) => {
      updateData((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => {
          if (s.id !== staffId) return s;
          const nextName = patch.name !== undefined ? patch.name.trim() : s.name;
          return {
            ...s,
            ...patch,
            name: nextName,
            initials: patch.name !== undefined ? buildInitials(nextName) : s.initials,
            languages:
              patch.languages !== undefined ? normalizeList(patch.languages) : s.languages,
            specializations:
              patch.specializations !== undefined
                ? normalizeList(patch.specializations)
                : s.specializations,
            experience:
              patch.experience !== undefined ? Number(patch.experience) || 0 : s.experience,
          };
        }),
      }));
      if (toastMessage) addToast(toastMessage);
    },
    [updateData, addToast]
  );

  const addStaff = useCallback(
    (payload) => {
      const nameClean = payload.name.trim();
      const rawWa = (payload.whatsapp || payload.phone || '').replace(/\D/g, '');
      const normalizedWa = rawWa.length === 10 ? `91${rawWa}` : rawWa;
      const newMember = {
        id: `staff-${Date.now()}`,
        name: nameClean,
        initials: buildInitials(nameClean),
        accent: STAFF_ACCENTS[Math.floor(Math.random() * STAFF_ACCENTS.length)],
        role: payload.role.trim() || 'Counter Chemist',
        qualification: payload.qualification?.trim() || 'D.Pharm',
        regNo: payload.regNo?.trim() || '',
        isPharmacist: Boolean(payload.isPharmacist || payload.regNo?.trim()),
        experience: Number(payload.experience) || 0,
        phone: payload.phone?.trim() || '+91 98XXXXXXXX',
        whatsapp: normalizedWa || STORE_CONFIG.whatsappNumber,
        counter: payload.counter?.trim() || 'Main Counter',
        languages: normalizeList(payload.languages).length
          ? normalizeList(payload.languages)
          : ['Hindi', 'English'],
        specializations: normalizeList(payload.specializations),
        shiftTiming: payload.shiftTiming?.trim() || '9:30 AM – 6:30 PM',
        weeklySchedule:
          payload.weeklySchedule?.trim() ||
          `Mon–Sat: ${payload.shiftTiming?.trim() || '9:30 AM – 6:30 PM'}`,
        shiftLabel: payload.shiftLabel || 'Morning & Evening',
        bio:
          payload.bio?.trim() ||
          (payload.isPharmacist
            ? 'Verified Pharmacist — Authorized to dispense Schedule H prescriptions.'
            : 'Dedicated pharmacy team member ready to assist with your medicines & billing.'),
        status: payload.status || 'on_duty',
      };
      updateData((prev) => ({
        ...prev,
        staff: [...prev.staff, newMember],
      }));
      addToast(`${newMember.name} added to store staff`);
      return newMember;
    },
    [updateData, addToast]
  );

  // ---- Billing & GST Invoices (Auto-deducts Live Inventory!) ----
  const createInvoice = useCallback(
    ({ patientName, phone, doctorName, paymentMode, staffMember, rawItems }) => {
      const year = new Date().getFullYear();
      const maxSeq = data.invoices.reduce((max, inv) => {
        const match = String(inv.id).match(/(\d+)$/);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 1042);
      const nextId = `INV-${year}-${maxSeq + 1}`;
      const totals = calculateInvoiceTotals(rawItems);

      const newInvoice = {
        id: nextId,
        patientName: patientName.trim(),
        phone: phone.trim(),
        doctorName: doctorName?.trim() || 'Self / OTC',
        paymentMode: paymentMode || 'UPI',
        dispensedBy: staffMember?.name || data.staff[0]?.name || 'Counter Pharmacist',
        dispensedRole: staffMember
          ? `${staffMember.role}${staffMember.regNo ? ` (${staffMember.regNo})` : ''}`
          : 'Registered Pharmacist',
        createdAt: new Date().toISOString(),
        ...totals,
      };

      // Deduct sold qty from live medicines inventory
      const qtyMap = new Map();
      totals.items.forEach((it) => {
        if (it.medicineId) {
          qtyMap.set(it.medicineId, (qtyMap.get(it.medicineId) || 0) + it.qty);
        }
      });

      updateData((prev) => ({
        ...prev,
        invoices: [newInvoice, ...prev.invoices],
        medicines: prev.medicines.map((m) => {
          const sold = qtyMap.get(m.id);
          if (!sold) return m;
          const nextQty = Math.max(0, m.stockQty - sold);
          return {
            ...m,
            stockQty: nextQty,
            status: deriveStatusFromQty(nextQty),
          };
        }),
      }));

      addToast(`Invoice ${nextId} generated & live stock deducted`);
      return newInvoice;
    },
    [data.invoices, data.staff, updateData, addToast]
  );

  // ---- Pickup Reservations ----
  const createReservation = useCallback(
    ({ medicine, qty, customerName, phone, paymentInfo = null }) => {
      const holdHours = STORE_CONFIG.demo.holdDurationHours || 2;
      const code = `RES-${Math.floor(4900 + Math.random() * 4999)}`;
      const totalPrice = Number((medicine.mrp * qty).toFixed(2));
      const isPaid = paymentInfo?.paymentStatus === 'paid';
      const reservation = {
        id: code,
        medicineId: medicine.id,
        medicineName: medicine.name,
        salt: medicine.salt,
        qty,
        totalPrice,
        customerName: customerName.trim(),
        phone: phone.trim(),
        status: 'active',
        paymentStatus: isPaid ? 'paid' : 'pay_at_counter',
        paymentMethod: isPaid ? paymentInfo.paymentMethod || 'UPI' : '',
        transactionId: isPaid ? paymentInfo.transactionId || '' : '',
        paidAt: isPaid ? paymentInfo.paidAt || new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + holdHours * 60 * 60 * 1000).toISOString(),
      };

      const paymentEntry = isPaid
        ? {
            transactionId: reservation.transactionId,
            type: 'reservation',
            refId: code,
            title: `${medicine.name} × ${qty}`,
            patientName: reservation.customerName,
            phone: reservation.phone,
            amount: totalPrice,
            method: reservation.paymentMethod,
            detail: paymentInfo.paymentDetail || 'demo@upi',
            createdAt: reservation.paidAt,
          }
        : null;

      updateData((prev) => ({
        ...prev,
        reservations: [reservation, ...prev.reservations],
        payments: paymentEntry ? [paymentEntry, ...prev.payments] : prev.payments,
        medicines: prev.medicines.map((m) => {
          if (m.id !== medicine.id) return m;
          const nextQty = Math.max(0, m.stockQty - qty);
          return {
            ...m,
            stockQty: nextQty,
            reservedQty: (m.reservedQty || 0) + qty,
            status: deriveStatusFromQty(nextQty),
          };
        }),
      }));
      addToast(
        isPaid
          ? `Paid hold token ${code} confirmed (${reservation.paymentMethod})`
          : `Hold token ${code} created for ${holdHours} hrs`
      );
      return reservation;
    },
    [updateData, addToast]
  );

  const updateReservationStatus = useCallback(
    (resId, nextStatus) => {
      updateData((prev) => {
        const target = prev.reservations.find((r) => r.id === resId);
        if (!target || target.status !== 'active') return prev;
        return {
          ...prev,
          reservations: prev.reservations.map((r) =>
            r.id === resId ? { ...r, status: nextStatus } : r
          ),
          medicines: prev.medicines.map((m) => {
            if (m.id !== target.medicineId) return m;
            const nextReserved = Math.max(0, (m.reservedQty || 0) - target.qty);
            if (nextStatus === 'released') {
              const restoredQty = m.stockQty + target.qty;
              return {
                ...m,
                stockQty: restoredQty,
                reservedQty: nextReserved,
                status: deriveStatusFromQty(restoredQty),
              };
            }
            return { ...m, reservedQty: nextReserved };
          }),
        };
      });
      addToast(
        nextStatus === 'picked_up' ? 'Marked as picked up' : 'Hold released & stock restored'
      );
    },
    [updateData, addToast]
  );

  // ---- Doctor OPD Actions ----
  const updateDoctor = useCallback(
    (docId, patch) => {
      updateData((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) => (d.id === docId ? { ...d, ...patch } : d)),
      }));
    },
    [updateData]
  );

  const incrementDoctorToken = useCallback(
    (docId, delta = 1) => {
      updateData((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.id === docId ? { ...d, currentToken: Math.max(0, (d.currentToken || 0) + delta) } : d
        ),
      }));
      addToast(delta > 0 ? 'Live OPD token advanced' : 'Live OPD token adjusted');
    },
    [updateData, addToast]
  );

  // ---- OPD Bookings ----
  const createBooking = useCallback(
    ({ doctor, shift, slot, patientName, patientAge, phone, complaint, paymentInfo = null }) => {
      const existingMax = data.bookings
        .filter((b) => b.doctorId === doctor.id)
        .reduce((max, b) => Math.max(max, b.tokenNumber), doctor.currentToken || 0);
      const tokenNumber = existingMax + 1;
      const isPaid = paymentInfo?.paymentStatus === 'paid';
      const bookingId = `OPD-${Math.floor(510 + Math.random() * 480)}`;
      const booking = {
        id: bookingId,
        tokenNumber,
        doctorId: doctor.id,
        doctorName: doctor.name,
        specialty: doctor.specialty,
        patientName: patientName.trim(),
        patientAge: patientAge?.trim() || '',
        phone: phone.trim(),
        shift: shift === 'morning' ? 'Morning Shift' : 'Evening Shift',
        slot,
        fee: doctor.fee,
        complaint: complaint?.trim() || '',
        status: 'confirmed',
        paymentStatus: isPaid ? 'paid' : 'pay_at_counter',
        paymentMethod: isPaid ? paymentInfo.paymentMethod || 'UPI' : '',
        transactionId: isPaid ? paymentInfo.transactionId || '' : '',
        paidAt: isPaid ? paymentInfo.paidAt || new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
      };

      const paymentEntry = isPaid
        ? {
            transactionId: booking.transactionId,
            type: 'opd',
            refId: bookingId,
            title: `OPD Token — ${doctor.name}`,
            patientName: booking.patientName,
            phone: booking.phone,
            amount: Number(doctor.fee) || 0,
            method: booking.paymentMethod,
            detail: paymentInfo.paymentDetail || 'demo@upi',
            createdAt: booking.paidAt,
          }
        : null;

      updateData((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
        payments: paymentEntry ? [paymentEntry, ...prev.payments] : prev.payments,
      }));
      addToast(
        isPaid
          ? `OPD Token #${tokenNumber} paid via ${booking.paymentMethod} & confirmed`
          : `OPD Token #${tokenNumber} booked for ${doctor.name}`
      );
      return booking;
    },
    [data.bookings, updateData, addToast]
  );

  // ---- Lab Package Orders ----
  const createLabOrder = useCallback(
    ({ pkg, patientName, phone, paymentInfo }) => {
      const orderId = `LAB-${Math.floor(310 + Math.random() * 680)}`;
      const paidAt = paymentInfo?.paidAt || new Date().toISOString();
      const method = paymentInfo?.paymentMethod || 'UPI';
      const txnId = paymentInfo?.transactionId || '';

      const order = {
        id: orderId,
        packageId: pkg.id,
        packageName: pkg.name,
        testsCount: pkg.testsCount,
        amount: Number(pkg.offerPrice) || 0,
        patientName: (patientName || 'Demo Patient').trim(),
        phone: (phone || '98XXXXXXXX').trim(),
        sampleType: pkg.sampleType,
        reportTime: pkg.reportTime,
        status: 'scheduled',
        paymentStatus: 'paid',
        paymentMethod: method,
        transactionId: txnId,
        paidAt,
        createdAt: paidAt,
      };

      const paymentEntry = {
        transactionId: txnId,
        type: 'lab',
        refId: orderId,
        title: pkg.name,
        patientName: order.patientName,
        phone: order.phone,
        amount: order.amount,
        method,
        detail: paymentInfo?.paymentDetail || 'demo@upi',
        createdAt: paidAt,
      };

      updateData((prev) => ({
        ...prev,
        labOrders: [order, ...prev.labOrders],
        payments: [paymentEntry, ...prev.payments],
      }));
      addToast(`${pkg.name} booked & paid (${method})`);
      return order;
    },
    [updateData, addToast]
  );

  const updateLabOrderStatus = useCallback(
    (orderId, status) => {
      updateData((prev) => ({
        ...prev,
        labOrders: prev.labOrders.map((o) => (o.id === orderId ? { ...o, status } : o)),
      }));
      addToast(`Lab order marked as ${status.replace('_', ' ')}`);
    },
    [updateData, addToast]
  );

  const updateBookingStatus = useCallback(
    (bookingId, status) => {
      updateData((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      }));
      addToast(`Booking marked as ${status}`);
    },
    [updateData, addToast]
  );

  // ---- Customer Inquiries ("Ask Pharmacist" & Direct Chemist Message) ----
  const createInquiry = useCallback(
    ({
      customerName,
      phone,
      query,
      rxImage = null,
      rxFileName = '',
      source = 'ask_pharmacist',
      assignedChemist = '',
    }) => {
      const ticketId = `INQ-${Math.floor(1050 + Math.random() * 8900)}`;
      const inquiry = {
        id: ticketId,
        customerName: customerName.trim(),
        phone: phone.trim(),
        query: query.trim(),
        status: 'pending',
        replyNote: '',
        assignedChemist: assignedChemist?.trim() || '',
        rxImage,
        rxFileName,
        source,
        createdAt: new Date().toISOString(),
        repliedAt: null,
      };
      updateData((prev) => ({
        ...prev,
        inquiries: [inquiry, ...prev.inquiries],
      }));
      addToast(
        assignedChemist
          ? `Message sent to ${assignedChemist} (${ticketId})`
          : `Inquiry Ticket ${ticketId} sent to pharmacist`
      );
      return inquiry;
    },
    [updateData, addToast]
  );

  const replyInquiry = useCallback(
    (inquiryId, status, replyNote) => {
      updateData((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === inquiryId
            ? {
                ...inq,
                status,
                replyNote,
                repliedAt: new Date().toISOString(),
              }
            : inq
        ),
      }));
      addToast(`Ticket ${inquiryId} updated — live on Customer View`);
    },
    [updateData, addToast]
  );

  const openQuickAsk = useCallback((prefillText = '') => {
    setAskPrefill(prefillText);
    setAskDrawerOpen(true);
  }, []);

  const loginAdmin = useCallback(
    (email, password) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      if (normalizedEmail === ADMIN_DEMO_EMAIL && password === ADMIN_DEMO_PASSWORD) {
        try {
          sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
          sessionStorage.setItem(ADMIN_VIEW_KEY, 'admin');
        } catch {
          // ignore
        }
        setIsAdminAuthenticated(true);
        setActiveViewState('admin');
        addToast('Signed in to Store Admin Panel');
        return { ok: true };
      }
      return {
        ok: false,
        error: 'Invalid Admin ID or Password. Check the Demo Access Credentials below.',
      };
    },
    [addToast]
  );

  const logoutAdmin = useCallback(() => {
    try {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
      sessionStorage.removeItem(ADMIN_VIEW_KEY);
    } catch {
      // ignore
    }
    setIsAdminAuthenticated(false);
    setActiveViewState('customer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast('Logged out of Store Admin Panel', 'info');
  }, [addToast]);

  const resetDemoData = useCallback(() => {
    const fresh = getInitialSeed();
    setData(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    addToast('Demo data restored to defaults', 'info');
  }, [addToast]);

  // Derived active pharmacist answering queries at the counter right now
  const activeCounterStaff = useMemo(() => {
    const onDutyLicensed = data.staff.find((s) => s.status === 'on_duty' && s.isPharmacist);
    if (onDutyLicensed) return onDutyLicensed;
    const onDutyAny = data.staff.find((s) => s.status === 'on_duty');
    if (onDutyAny) return onDutyAny;
    const onBreak = data.staff.find((s) => s.status === 'on_break' && s.isPharmacist);
    return onBreak || null;
  }, [data.staff]);

  // Derived Overview Metrics
  const stats = useMemo(() => {
    const inStockMeds = data.medicines.filter((m) => m.status === 'in_stock').length;
    const lowStockMeds = data.medicines.filter((m) => m.status === 'low_stock').length;
    const outOfStockMeds = data.medicines.filter((m) => m.status === 'out_of_stock').length;
    const doctorsSitting = data.doctors.filter((d) => d.status === 'sitting_now').length;
    const staffOnDuty = data.staff.filter((s) => s.status === 'on_duty').length;
    const pendingInquiries = data.inquiries.filter((i) => i.status === 'pending').length;
    const todayBookings = data.bookings.filter((b) => b.status !== 'cancelled').length;
    const activeReservations = data.reservations.filter((r) => r.status === 'active').length;
    const estimatedOpdRevenue = data.bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + (Number(b.fee) || 0), 0);

    const todayStr = new Date().toDateString();
    const todayInvoices = data.invoices.filter(
      (inv) => new Date(inv.createdAt).toDateString() === todayStr
    );
    const totalSalesToday = todayInvoices.reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0);

    const paidOpdRevenueToday = data.bookings
      .filter(
        (b) =>
          b.status !== 'cancelled' &&
          b.paymentStatus === 'paid' &&
          new Date(b.paidAt || b.createdAt).toDateString() === todayStr
      )
      .reduce((sum, b) => sum + (Number(b.fee) || 0), 0);

    const paidLabRevenueToday = data.labOrders
      .filter(
        (o) =>
          o.status !== 'cancelled' &&
          o.paymentStatus === 'paid' &&
          new Date(o.paidAt || o.createdAt).toDateString() === todayStr
      )
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0);

    const paidReservationRevenueToday = data.reservations
      .filter(
        (r) =>
          r.status !== 'released' &&
          r.paymentStatus === 'paid' &&
          new Date(r.paidAt || r.createdAt).toDateString() === todayStr
      )
      .reduce((sum, r) => sum + (Number(r.totalPrice) || 0), 0);

    const onlinePaymentsToday = Number(
      (paidOpdRevenueToday + paidLabRevenueToday + paidReservationRevenueToday).toFixed(2)
    );
    const todayRevenue = Number((totalSalesToday + onlinePaymentsToday).toFixed(2));
    const paidBookingsCount = data.bookings.filter(
      (b) => b.status !== 'cancelled' && b.paymentStatus === 'paid'
    ).length;

    return {
      totalMedicines: data.medicines.length,
      inStockMeds,
      lowStockMeds,
      outOfStockMeds,
      doctorsSitting,
      totalDoctors: data.doctors.length,
      staffOnDuty,
      totalStaff: data.staff.length,
      pendingInquiries,
      todayBookings,
      activeReservations,
      estimatedOpdRevenue,
      totalInvoices: data.invoices.length,
      todayInvoiceCount: todayInvoices.length,
      totalSalesToday: Number(totalSalesToday.toFixed(2)),
      paidOpdRevenueToday: Number(paidOpdRevenueToday.toFixed(2)),
      paidLabRevenueToday: Number(paidLabRevenueToday.toFixed(2)),
      paidReservationRevenueToday: Number(paidReservationRevenueToday.toFixed(2)),
      onlinePaymentsToday,
      todayRevenue,
      paidBookingsCount,
      labOrdersCount: data.labOrders.length,
    };
  }, [data]);

  const value = useMemo(
    () => ({
      medicines: data.medicines,
      doctors: data.doctors,
      staff: data.staff,
      invoices: data.invoices,
      inquiries: data.inquiries,
      bookings: data.bookings,
      reservations: data.reservations,
      labOrders: data.labOrders,
      payments: data.payments,
      activeCounterStaff,
      stats,
      activeView,
      setActiveView,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      openAdminPortal,
      adminTab,
      setAdminTab,
      askDrawerOpen,
      setAskDrawerOpen,
      askPrefill,
      setAskPrefill,
      openQuickAsk,
      toasts,
      addToast,
      dismissToast,
      setMedicineStatus,
      adjustMedicineQty,
      updateMedicinePrice,
      addMedicine,
      getSubstitutes,
      updateStaff,
      addStaff,
      createInvoice,
      createReservation,
      updateReservationStatus,
      updateDoctor,
      incrementDoctorToken,
      createBooking,
      updateBookingStatus,
      createLabOrder,
      updateLabOrderStatus,
      createInquiry,
      replyInquiry,
      resetDemoData,
    }),
    [
      data,
      activeCounterStaff,
      stats,
      activeView,
      setActiveView,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      openAdminPortal,
      adminTab,
      askDrawerOpen,
      askPrefill,
      openQuickAsk,
      toasts,
      addToast,
      dismissToast,
      setMedicineStatus,
      adjustMedicineQty,
      updateMedicinePrice,
      addMedicine,
      getSubstitutes,
      updateStaff,
      addStaff,
      createInvoice,
      createReservation,
      updateReservationStatus,
      updateDoctor,
      incrementDoctorToken,
      createBooking,
      updateBookingStatus,
      createLabOrder,
      updateLabOrderStatus,
      createInquiry,
      replyInquiry,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
