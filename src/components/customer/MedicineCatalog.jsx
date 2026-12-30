import React, { useMemo, useState } from 'react';
import { Pill, MessageCircleQuestion, SearchX, Filter, RotateCcw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { matchesMedicineQuery } from '../../utils/helpers';
import { MedicineCard } from './MedicineCard';
import { ReserveModal } from './ReserveModal';

const STATUS_FILTERS = [
  { key: 'all', label: 'All Stock' },
  { key: 'in_stock', label: 'In Stock' },
  { key: 'low_stock', label: 'Low Stock' },
  { key: 'out_of_stock', label: 'Out of Stock' },
];

export function MedicineCatalog({
  searchQuery,
  onSearchChange,
  statusFilter = 'all',
  onStatusFilterChange,
  categoryFilter = 'All',
  onCategoryFilterChange,
}) {
  const { medicines, getSubstitutes, openQuickAsk } = useStore();
  const [localStatus, setLocalStatus] = useState('all');
  const [localCategory, setLocalCategory] = useState('All');
  const [showAll, setShowAll] = useState(false);
  const [reserveMed, setReserveMed] = useState(null);

  const activeStatus = onStatusFilterChange ? statusFilter : localStatus;
  const setStatus = onStatusFilterChange || setLocalStatus;
  const activeCategory = onCategoryFilterChange ? categoryFilter : localCategory;
  const setCategory = onCategoryFilterChange || setLocalCategory;

  const categories = useMemo(() => {
    const set = new Set(medicines.map((m) => m.category));
    return ['All', ...Array.from(set)];
  }, [medicines]);

  const filtered = useMemo(() => {
    return medicines.filter((m) => {
      if (activeStatus !== 'all' && m.status !== activeStatus) return false;
      if (activeCategory !== 'All' && m.category !== activeCategory) return false;
      return matchesMedicineQuery(m, searchQuery);
    });
  }, [medicines, searchQuery, activeStatus, activeCategory]);

  const isFiltered = Boolean(
    searchQuery.trim() || activeStatus !== 'all' || activeCategory !== 'All'
  );
  const visible = isFiltered || showAll ? filtered : filtered.slice(0, 9);

  const handleNotify = (med) => {
    openQuickAsk(`Please notify me when ${med.name} (${med.salt}) is back in stock.`);
  };

  const resetAll = () => {
    onSearchChange('');
    setStatus('all');
    setCategory('All');
  };

  return (
    <section id="medicines" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Pill className="h-3.5 w-3.5" />
              Live Pharmacy Inventory
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Search Medicines &amp; Generic Substitutes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Showing <strong className="text-slate-800 tabular-nums">{filtered.length}</strong> of{' '}
              {medicines.length} items
              {searchQuery.trim() ? (
                <>
                  {' '}
                  for <strong className="text-teal-800">&lsquo;{searchQuery.trim()}&rsquo;</strong>
                </>
              ) : (
                ' — updates instantly from Store Admin.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              openQuickAsk(
                searchQuery.trim()
                  ? `Ye medicine abhi available hai kya? ${searchQuery.trim()}`
                  : ''
              )
            }
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-teal-200 bg-[#F0FDFA] px-4 py-2.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100 sm:self-auto"
          >
            <MessageCircleQuestion className="h-4 w-4" />
            Can&apos;t find a medicine? Ask Pharmacist
          </button>
        </div>

        {/* Filters bar */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/80 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:pb-0">
            {STATUS_FILTERS.map((f) => {
              const active = activeStatus === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatus(f.key)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={activeCategory}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-teal-600 focus:outline-none md:w-52"
              aria-label="Filter medicines by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
            {isFiltered && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Grid */}
        {visible.length === 0 ? (
          <div className="mt-8 rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <SearchX className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              No medicine found for &lsquo;{searchQuery.trim() || 'your filter'}&rsquo;
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              Even if it isn&apos;t listed here, our pharmacist can check counter stock or arrange
              it by evening.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  openQuickAsk(
                    `Ye medicine abhi available hai kya? ${searchQuery.trim() || '(Type medicine name)'}`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800"
              >
                <MessageCircleQuestion className="h-4 w-4" />
                Ask Pharmacist about &lsquo;{searchQuery.trim() || 'this medicine'}&rsquo;
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Show All Medicines
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((med) => (
                <MedicineCard
                  key={med.id}
                  medicine={med}
                  substitutes={getSubstitutes(med)}
                  onReserve={setReserveMed}
                  onNotify={handleNotify}
                />
              ))}
            </div>

            {!isFiltered && filtered.length > 9 && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setShowAll((s) => !s)}
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-white px-6 py-3 text-sm font-bold text-teal-800 shadow-sm transition hover:bg-teal-50"
                >
                  {showAll ? 'Show Fewer Medicines' : `View All ${filtered.length} Medicines`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <ReserveModal medicine={reserveMed} onClose={() => setReserveMed(null)} />
    </section>
  );
}
