# 🏥 MedPulse Care — White-Label Pharmacy & Polyclinic SaaS Platform (Interactive MVP)

**MedPulse Care** is an all-in-one, white-label healthcare storefront and pharmacy operations prototype built for neighborhood medical stores and polyclinics. It bridges the everyday gap between local pharmacies/clinics and patients—eliminating repeated phone calls to check medicine stock, wasted clinic visits when doctors are unavailable, and misplaced paper tax bills—while giving store owners a real-time operations dashboard.

![React](https://img.shields.io/badge/React-18+-0F766E?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-Bundler-0F766E?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-0F766E?style=flat-square&logo=tailwindcss)
![State](https://img.shields.io/badge/State-Context_API_%2B_LocalStorage-0F766E?style=flat-square)
![Print Ready](https://img.shields.io/badge/Tax_Invoice-1--Page_A4_Print_Ready-0F766E?style=flat-square)
![License](https://img.shields.io/badge/License-All_Rights_Reserved-slate?style=flat-square)

---

## 📑 Table of Contents
1. [Problem Statement & Solution Matrix](#-problem-statement--solution-matrix)
2. [System Architecture Diagram](#-system-architecture-diagram)
3. [Live Data-Sync Workflow (Sequence Diagram)](#-live-data-sync-workflow-sequence-diagram)
4. [Data Schema & Entity Relationship Diagram](#-data-schema--entity-relationship-diagram)
5. [Complete Feature Breakdown](#-complete-feature-breakdown)
   - [Customer Storefront (8 Modules)](#a-customer-storefront-8-modules)
   - [Store Owner / Clinic Admin Panel (6 Tabs)](#b-store-owner--clinic-admin-panel-6-tabs)
6. [Interactive Demo Walkthrough (Try It Live)](#-interactive-demo-walkthrough-try-it-live)
7. [White-Label Configuration Architecture](#-white-label-configuration-architecture)
8. [Project Folder Structure](#-project-folder-structure)
9. [Getting Started Locally](#-getting-started-locally)
10. [Production Roadmap](#-production-roadmap)
11. [Copyright & Demo Disclaimer](#-copyright--demo-disclaimer)

---

## 🎯 Problem Statement & Solution Matrix

Local pharmacies and polyclinics often rely on manual registers or disconnected billing software, creating daily friction for patients and counter staff:

| Real-World Problem | How MedPulse Care Solves It |
| :--- | :--- |
| Customers call repeatedly asking *"Dawai available hai kya?"* | **Live Medicine Search** with autocomplete dropdown, real-time stock badges (`In Stock`, `Low Stock`, `Out of Stock`), and an **Ask Pharmacist** ticket drawer. |
| Customers leave empty-handed when a specific brand is out of stock | **Automatic Salt-Substitute Engine** detects out-of-stock items and immediately suggests in-stock generic/same-salt alternatives. |
| Patients visit clinics without knowing doctor shifts or queue length | **Today's Doctor Schedule & Live OPD Board** displaying `Sitting Now` status, Morning/Evening shifts, and live running queue token numbers. |
| Lost paper bills during insurance claims or doctor follow-ups | **Online GST Tax Invoice Lookup** with 1-click **Single-Page A4 PDF/Print** generation and WhatsApp sharing. |
| No visibility into who is dispensing medicines at the pharmacy counter | **On-Duty Chemists Directory & Profile Modal** showing verified State Pharmacy Council Reg. Nos., qualifications, shifts, and direct contact actions. |
| Scattered diagnostic bookings and manual payment tracking | **Selectable Lab Checkup Packages** with an integrated **Indian UPI / Card / NetBanking Demo Checkout** synced to Admin revenue stats. |

---

## 🏗️ System Architecture Diagram

MedPulse Care uses a **Single Source of Truth** frontend architecture powered by React Context and `localStorage`. Switching the top navbar toggle between **Customer** and **Store Admin (Demo)** updates the entire application state instantaneously without external backend latency.

```mermaid
flowchart TD
    subgraph ConfigLayer["1. White-Label & Seed Data Layer"]
        SC["src/config/storeConfig.js<br/>(Store Name, Tagline, GSTIN, DL No., Hours)"]
        SD["src/data/seedData.js<br/>(20+ Medicines, Doctors, Chemists, Sample Invoices)"]
    end

    subgraph StateEngine["2. Unified State & Persistence Engine"]
        CTX["React Context Provider<br/>(Global Actions, Billing & Live Filters)"]
        LS[("Browser localStorage<br/>(Persistent State + Reset Demo Utility)")]
        CTX <--> LS
    end

    subgraph CustomerUI["3A. Customer Storefront View"]
        C1["Hero Live Medicine Search &<br/>Same-Salt Substitute Suggestions"]
        C2["Today's Doctor Schedule &<br/>OPD Token Booking Modal"]
        C3["Online GST Invoice Lookup &<br/>1-Page A4 Print Portal"]
        C4["On-Duty Chemists Directory &<br/>Full Profile / Contact Modal"]
        C5["Ask Pharmacist Drawer &<br/>Prescription Photo Upload"]
        C6["Lab Checkup Packages &<br/>UPI / Card Payment Gateway"]
    end

    subgraph AdminUI["3B. Store Owner / Clinic Admin View"]
        A1["Overview Analytics &<br/>Daily Revenue KPIs"]
        A2["Medicine Inventory Manager<br/>(Batch, Expiry, +/- Stock)"]
        A3["Quick GST Bill Generator<br/>(Auto Stock Deduction)"]
        A4["Doctor OPD & Queue Control<br/>(+1 Live Token Increment)"]
        A5["Chemists & Staff Duty Control<br/>(Live Shift & Profile Manager)"]
        A6["Inquiries & Bookings Manager<br/>(1-Click Live Ticket Replies)"]
    end

    SC --> CTX
    SD --> CTX
    CTX <--> CustomerUI
    CTX <--> AdminUI




    sequenceDiagram
    actor Owner as Store Owner / Chemist (Admin View)
    participant Engine as React Context + localStorage
    actor Patient as Patient / Customer (Customer View)

    Note over Owner,Patient: Flow 1: Live GST Billing & Customer A4 Invoice Download
    Owner->>Engine: Select medicines, patient mobile & dispensing chemist
    Engine->>Engine: Generate sequential Invoice ID (e.g., INV-2026-1045)
    Engine->>Engine: Auto-deduct sold quantity from live Medicine Stock
    Patient->>Engine: Search by Invoice ID or Mobile Number in Invoice Portal
    Engine-->>Patient: Render Indian Pharmacy GST Tax Invoice
    Patient->>Patient: Print / Save clean 1-Page A4 PDF (@media print)

    Note over Owner,Patient: Flow 2: Live Stock Toggle & Salt-Substitute Suggestion
    Owner->>Engine: Toggle "Dolo 650" to Out of Stock
    Engine-->>Patient: Display "Out of Stock" + auto-suggest in-stock "Calpol 650"

    Note over Owner,Patient: Flow 3: Live Doctor OPD & Inquiry Response
    Owner->>Engine: Set Dr. Verma to "Sitting Now" (+1 Token) & reply to inquiry
    Engine-->>Patient: Update live OPD badge, queue token & inquiry ticket status





