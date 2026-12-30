import React, { useRef, useState } from 'react';
import { useStore } from './context/StoreContext';
import { Navbar } from './components/common/Navbar';
import { ToastContainer } from './components/common/Toast';
import { TrustBar } from './components/customer/TrustBar';
import { HeroSearch } from './components/customer/HeroSearch';
import { MedicineCatalog } from './components/customer/MedicineCatalog';
import { DoctorSchedule } from './components/customer/DoctorSchedule';
import { AskPharmacist } from './components/customer/AskPharmacist';
import { InvoiceLookup } from './components/customer/InvoiceLookup';
import { StaffDirectory } from './components/customer/StaffDirectory';
import { LabServices } from './components/customer/LabServices';
import { Footer } from './components/customer/Footer';
import { AskDrawer } from './components/customer/AskDrawer';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLogin } from './components/admin/AdminLogin';

export default function App() {
  const { activeView, isAdminAuthenticated } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const searchInputRef = useRef(null);

  const resetMedicineFilters = () => {
    setStatusFilter('all');
    setCategoryFilter('All');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {activeView === 'customer' ? (
        <>
          <TrustBar />
          <main>
            <HeroSearch
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onResetFilters={resetMedicineFilters}
              inputRef={searchInputRef}
            />
            <MedicineCatalog
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
            />
            <DoctorSchedule />
            <AskPharmacist />
            <InvoiceLookup />
            <StaffDirectory />
            <LabServices />
          </main>
          <Footer />
          <AskDrawer />
        </>
      ) : activeView === 'admin' && isAdminAuthenticated ? (
        <AdminLayout />
      ) : (
        <AdminLogin />
      )}

      <ToastContainer />
    </div>
  );
}
