/**
 * White-Label Store Configuration
 * ---------------------------------------------------------------------------
 * Edit ONLY this file to rebrand MedPulse Care for any pharmacy or polyclinic
 * in under 2 minutes. Every header, footer, WhatsApp link, working-hour badge,
 * delivery PIN checker, GST invoice, and OPD token pulls from this config.
 */

export const STORE_CONFIG = {
  brandName: 'MedPulse Care',
  shortName: 'MedPulse',
  logoInitials: 'MP',
  storeTagline: 'Trusted Neighbourhood Pharmacy & Polyclinic',
  tagline: 'Trusted Neighbourhood Pharmacy & Polyclinic',
  city: 'City XXXXX',
  state: 'India',
  currencySymbol: '₹',
  currencyCode: 'INR',

  // Contact Details (Masked Demo Numbers — Safe for Public Demos & LinkedIn)
  phoneDisplay: '+91 98XXXXXXXX',
  phoneHref: '+9198XXXXXXXX',
  whatsappNumber: '9198XXXXXXXX',
  emergencyDisplay: '+91 98XXXXXXXX',
  emergencyHref: '+9198XXXXXXXX',
  email: 'care@medpulsecare.in',

  // Address (Masked Demo Format — Safe to Share Publicly)
  addressLine1: 'Shop XX, XXXXX Arcade, Near Main Chowk',
  addressLine2: 'City XXXXX – XXXXXX',
  landmark: 'Near Main Chowk',

  // Compliance / Regulatory Metadata (Masked Demo Placeholders — Safe to Share Publicly)
  drugLicenseNo: 'DL-MH-20B/21B-XXXXX',
  drugLicense: 'DL-MH-20B/21B-XXXXX', // backward-compatible alias
  gstin: '27XXXXXXXXXX1Z5',
  gstNumber: '27XXXXXXXXXX1Z5', // backward-compatible alias
  pharmacistName: 'R.K. Sharma (B.Pharm, Reg. #MHPC-XXXXX)',
  establishedYear: '2016',

  // Working Hours (24-hour integers for automatic Open/Closed calculation)
  workingHours: {
    morning: { open: 8, openMin: 30, close: 14, closeMin: 0, label: '8:30 AM – 2:00 PM' },
    evening: { open: 16, openMin: 30, close: 22, closeMin: 30, label: '4:30 PM – 10:30 PM' },
    sundayLabel: '9:00 AM – 1:30 PM & 5:00 PM – 9:00 PM',
    summary: 'Mon–Sat: 8:30 AM – 2:00 PM & 4:30 PM – 10:30 PM',
    pharmacyContinuousNote: '24×7 Emergency Medicine Window on Call',
  },

  // Home Delivery Checker (Accepts any 6-digit demo PIN code)
  delivery: {
    freeAbove: 499,
    standardFee: 30,
    demoAnyPin: true,
    defaultEta: 'Express 30-min Delivery Available',
    samplePinPlaceholder: '411001',
  },

  // Demo presentation labels
  demo: {
    enabled: true,
    label: 'Interactive Demo',
    storageKey: 'medpulse_demo_v8',
    holdDurationHours: 2,
  },

  // Lab Tests / Health Checkup Quick Inquiry Packages
  labPackages: [
    {
      id: 'lab-full-body',
      name: 'Complete Health Checkup',
      testsCount: 64,
      mrp: 1999,
      offerPrice: 999,
      sampleType: 'Home Sample Collection',
      reportTime: 'Same Day (8 PM)',
      highlights: ['CBC & ESR', 'Lipid Profile', 'Liver & Kidney Panel', 'HbA1c & Thyroid'],
      popular: true,
    },
    {
      id: 'lab-fever',
      name: 'Seasonal Fever Profile',
      testsCount: 8,
      mrp: 850,
      offerPrice: 499,
      sampleType: 'Walk-in / Home Visit',
      reportTime: 'Within 4–6 hrs',
      highlights: ['CBC with Platelets', 'Dengue NS1 & IgM', 'Malaria Antigen', 'CRP Test'],
      popular: false,
    },
    {
      id: 'lab-diabetes',
      name: 'Diabetes Care Panel',
      testsCount: 12,
      mrp: 990,
      offerPrice: 549,
      sampleType: 'Fasting (Home Visit)',
      reportTime: 'Same Day',
      highlights: ['HbA1c (3-mo avg)', 'Fasting Blood Sugar', 'Post-Prandial Sugar', 'Urine Microalbumin'],
      popular: false,
    },
    {
      id: 'lab-thyroid',
      name: 'Thyroid & Vitamin Panel',
      testsCount: 5,
      mrp: 1450,
      offerPrice: 749,
      sampleType: 'Home Sample Collection',
      reportTime: 'Next Morning',
      highlights: ['TSH, T3, T4', 'Vitamin D3 (25-OH)', 'Vitamin B12'],
      popular: false,
    },
  ],
};

export default STORE_CONFIG;
