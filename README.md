# MedPulse Care

A responsive pharmacy and polyclinic management demo built with React 19, Vite, and Tailwind CSS. MedPulse Care brings a customer-facing pharmacy experience and a store administration workspace together in one interactive frontend.

> **Project type:** Frontend demo  
> **Status:** Demo / prototype  
> **Repository:** https://github.com/satyamkumarkewot/medpulse-care-demo

## Overview

MedPulse Care is a demo platform for a neighbourhood pharmacy and polyclinic. Customers can explore medicine availability, view doctor schedules, contact pharmacy staff, look up invoices, and explore lab services. Store staff can switch to an administration workspace to manage inventory, billing, doctors, staff, and customer inquiries.

The current repository is implemented as a React + Vite frontend. Application data is initialized from sample seed data and persisted in the browser's `localStorage`; the repository does not currently demonstrate a connected backend API or shared production database.

## Features

### Customer experience

- Medicine catalogue with search and category/status filters.
- Medicine stock status and generic-equivalent suggestions based on matching salt keys.
- Doctor OPD schedule section.
- Pharmacist inquiry / ask-a-pharmacist interface.
- Invoice lookup interface.
- Pharmacy staff directory.
- Lab service and health-checkup package information.
- Customer-facing view that reflects changes made in the admin workspace in the same browser.

### Admin workspace

- Overview dashboard with operational statistics.
- Medicine inventory management, including stock status, quantity, and price updates.
- Billing and invoice workflows.
- Doctor schedule controls.
- Chemist and staff management.
- Inquiry and booking management.
- Demo data reset option.
- Responsive navigation for smaller screens.

### Demo data and persistence

- Preloaded sample records make the interface usable immediately.
- Changes are stored in browser `localStorage`.
- Browser tabs on the same origin synchronize stored changes through the browser storage event.
- Reset Demo Data restores the sample dataset.

> **Important:** This is a demonstration project, not a production pharmacy, medical, billing, or patient-record system. Sample data, masked contact details, placeholder licences/GST information, and demo workflows must be replaced and properly validated before any real-world use. Do not enter real patient or sensitive health information.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| Vite 6 | Development server and production build |
| Tailwind CSS 4 | Utility-first styling |
| Lucide React | Interface icons |
| JavaScript (ES modules) | Application logic |
| Browser `localStorage` | Demo data persistence |

## Getting Started

### Prerequisites

- Node.js (a current LTS release is recommended)
- npm
- Git

Check your installed versions:

```bash
node --version
npm --version
git --version
```

### 1. Clone the repository

```bash
git clone https://github.com/satyamkumarkewot/medpulse-care-demo.git
cd medpulse-care-demo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Vite will print a local URL in the terminal, usually:

```text
http://localhost:5173
```

Open the URL shown in your terminal in a browser.

### 4. Create a production build

```bash
npm run build
```

The optimized production files are generated in the `dist/` directory.

### 5. Preview the production build locally

```bash
npm run preview
```

Open the local URL printed by Vite.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Builds the application for production |
| `npm run preview` | Serves the production build locally for preview |

## Project Configuration

The white-label store configuration is maintained in:

```text
src/config/storeConfig.js
```

This file contains demo branding and configurable store details such as:

- Store name and tagline
- City and address placeholders
- Currency settings
- Masked phone, WhatsApp, and email details
- Placeholder regulatory metadata
- Working hours
- Demo delivery settings
- Sample lab packages

Update these values carefully when creating a legitimate customized demo. Do not publish real credentials, private contact details, or unverified regulatory information.

## Data and Architecture Notes

- `src/main.jsx` mounts the React application and wraps it in `StoreProvider`.
- `src/App.jsx` switches between the customer interface and admin workspace.
- `src/context/StoreContext.jsx` centralizes demo state and application actions.
- `src/data/seedData.js` supplies sample medicines, doctors, staff, invoices, and other demo records.
- `src/components/` contains the customer-facing and admin UI components.
- `src/utils/` contains shared helper functions.

### Current limitations

- No backend service or REST API is configured in the inspected project.
- Data is stored per browser in `localStorage`, not in a central database.
- `localStorage` is not suitable for secure multi-user or production patient data.
- There is no demonstrated production authentication/authorization system in the inspected app entry points.
- Demo contact, address, licence, GST, and other business details are placeholders.
- Sample medicine and lab information is for interface demonstration only and must not be treated as medical advice or a live stock feed.

## Suggested Future Enhancements

These are possible next steps, not features claimed as already implemented:

- Add a secure backend API and relational database.
- Implement authentication, role-based access, and audit logs.
- Add server-side inventory, billing, appointment, and inquiry management.
- Add validated prescription and patient-data workflows with appropriate privacy and security controls.
- Integrate verified payment, notification, and delivery providers where required.
- Add automated tests, error monitoring, and deployment documentation.

## Screenshots

Add screenshots of the running application here. For example:

```markdown
## 📸 Screenshots

### Customer Dashboard
![Customer Dashboard](docs/screenshots/customer-dashboard.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)
```

Only include screenshots that are actually present in the repository.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add your feature"`.
4. Push the branch: `git push origin feature/your-feature`.
5. Open a pull request describing your changes.

## License

No license file was visible in the repository when this README was prepared. Unless a license is added, do not assume that the project is open source or that others have permission to reuse, modify, or distribute it.

## Author

**Satyam Kumar Kewot**

- GitHub: [@satyamkumarkewot](https://github.com/satyamkumarkewot)
- Project repository: [medpulse-care-demo](https://github.com/satyamkumarkewot/medpulse-care-demo)

---

*MedPulse Care is an educational/demo software project. It is not a substitute for professional medical, pharmacy, legal, or regulatory systems.*
