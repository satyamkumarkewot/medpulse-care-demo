<div align="center">

# 🏥 MedPulse Care

### Smart Healthcare. Simplified Experience.

**A Modern Pharmacy & Polyclinic Management Platform**

A unified digital healthcare experience designed to connect patients, pharmacies, and clinics through an intuitive and interactive platform.

<br/>

[🌐 Live Demo](https://medpulse-care-demo-seven.vercel.app/) · [📂 GitHub Repository](https://github.com/satyamkumarkewot/medpulse-care-demo)

<br/>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-Interactive_Demo-success?style=for-the-badge)

</div>

---

## 📌 Overview

**MedPulse Care** is an interactive healthcare management platform built to simplify everyday operations for local pharmacies and polyclinics.

Traditional healthcare services often involve repeated phone calls to check medicine availability, uncertainty about doctor schedules, manual billing processes, and disconnected patient services.

MedPulse Care brings these experiences together in one digital platform.

It provides two primary experiences:

- **Customer Storefront:** Helps patients explore medicines, check availability, view doctors' schedules, book OPD tokens, and access invoices.
- **Admin Dashboard:** Helps pharmacy and clinic operators manage inventory, doctor schedules, OPD queues, billing, and operational information.

The project is currently an interactive MVP/demo built with React and browser-based state persistence.

---

## ✨ Key Features

### 👨‍⚕️ Customer Experience

| Feature | Description |
|---|---|
| 💊 Medicine Search | Search medicines with autocomplete and stock availability indicators. |
| 🔄 Medicine Alternatives | Suggests available alternatives based on matching salt information. |
| 🩺 Doctor Directory | Explore available doctors and their schedules. |
| 📅 OPD Booking | Interactive appointment and token-booking experience. |
| 📊 Live OPD Board | View doctor availability and running queue information. |
| 🧾 Invoice Lookup | Search sample invoices using invoice details. |
| 🖨️ PDF / Print Invoice | Generate printable A4 invoice documents. |
| 💬 Ask Pharmacist | Submit medicine-related enquiries through an interactive interface. |

### 🏪 Pharmacy & Clinic Admin

| Feature | Description |
|---|---|
| 📦 Inventory Management | Manage medicine records and stock quantities. |
| 📉 Stock Monitoring | Identify low-stock and out-of-stock medicines. |
| 👨‍⚕️ Doctor Management | Manage doctor information and availability. |
| 🎫 OPD Queue Management | Monitor and control patient queue information. |
| 🧾 GST Billing | Generate and manage demo tax invoices. |
| 📈 Revenue Overview | View sample revenue and operational statistics. |
| 💊 Stock Synchronization | Reflect inventory changes across customer-facing views. |

### 💳 Demo Checkout

- Interactive diagnostic package selection.
- Demo payment interface.
- UPI, Card and NetBanking checkout options.
- Sample checkout and revenue information.

**Note:** Payment options are simulated for demonstration and do not process real transactions.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| JavaScript (ES6+) | Application logic |
| Vite 6 | Development server and build tool |
| Tailwind CSS 4 | Styling and responsive UI |
| Lucide React | Icons |
| React Context API | Global application state |
| Browser localStorage | Demo data persistence |
| Vercel | Deployment and hosting |

---

## 🏗️ Application Architecture

MedPulse Care follows a frontend-based architecture with a centralized state management approach.

```mermaid
flowchart TD
    A[Configuration & Sample Data] --> B[React Application]
    B --> C[React Context API]
    C <--> D[Browser localStorage]
    C --> E[Customer Storefront]
    C --> F[Admin Dashboard]
    E --> G[Medicine Search]
    E --> H[Doctor & OPD]
    E --> I[Invoice Portal]
    F --> J[Inventory Management]
    F --> K[Queue Management]
    F --> L[Billing & Reports]
```

### How It Works

1. Sample data is loaded through application configuration and data files.
2. React Context manages shared application state.
3. Browser localStorage preserves supported demo changes.
4. Customer and admin interfaces use the centralized state.
5. Changes made through supported admin operations can be reflected in the customer interface.

---

## 🔄 Example Workflow

**Medicine Inventory & Billing Workflow**

```mermaid
sequenceDiagram
    participant A as Admin
    participant S as Application State
    participant C as Customer

    A->>S: Update medicine inventory
    S->>S: Persist demo state
    C->>S: Search for medicine
    S-->>C: Return updated availability
    A->>S: Generate invoice
    S-->>A: Save invoice information
    C->>S: Search invoice
    S-->>C: Display invoice details
```

---

## 📸 Screenshots

Explore the live application to see the customer storefront and admin dashboard.

**Live Preview:**  
https://medpulse-care-demo-seven.vercel.app/

> Screenshots can be added here as the project UI evolves.

---

## 🚀 Getting Started

Follow these steps to run MedPulse Care locally.

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/satyamkumarkewot/medpulse-care-demo.git
```

### 2. Navigate to the Project

```bash
cd medpulse-care-demo
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

### 5. Open in Browser

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 📁 Project Structure

```text
medpulse-care-demo/
│
├── docs/
│
├── src/
│   ├── components/
│   ├── config/
│   ├── context/
│   ├── data/
│   ├── pages/
│   └── ...
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

*Note: This is a high-level structural overview. Refer to the repository for the exact current file organization.*

---

## 🔮 Future Roadmap

The following improvements are planned for future development:

- [ ] Backend API integration.
- [ ] Secure authentication and role-based access.
- [ ] Database integration for persistent records.
- [ ] Real-time inventory synchronization.
- [ ] Actual payment gateway integration.
- [ ] Secure patient and appointment management.
- [ ] Multi-pharmacy and multi-clinic support.
- [ ] Advanced analytics and reporting.
- [ ] Automated notifications and reminders.
- [ ] Production-grade security and data protection.

---

## ⚠️ Demo Disclaimer

MedPulse Care is an educational and portfolio demonstration project.

- The application currently uses sample/demo data.
- Application state is managed on the frontend using React Context and localStorage.
- Payment methods are simulated.
- It is not connected to a production healthcare database.
- It is not intended for real patient records, clinical decisions, or actual medical transactions.

A production deployment would require secure backend services, authentication, database infrastructure, privacy controls, and appropriate healthcare compliance measures.

---

## 👨‍💻 Developer

**Satyam Kumar Kewot**

B.Tech Computer Science & Engineering  
Full Stack Development | Software Engineering | AI & Technology

- GitHub: [@satyamkumarkewot](https://github.com/satyamkumarkewot)
- Project: [MedPulse Care](https://github.com/satyamkumarkewot/medpulse-care-demo)
- Live Demo: [Visit MedPulse Care](https://medpulse-care-demo-seven.vercel.app/)

---

<div align="center">

### Built with ❤️ and a vision to simplify digital healthcare.

**MedPulse Care — Healthcare, Connected.**

</div>
