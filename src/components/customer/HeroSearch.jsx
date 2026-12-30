import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  Pill,
  Stethoscope,
  MessageCircleQuestion,
  Sparkles,
  CheckCircle2,
  Repeat2,
  ArrowRight,
  SearchX,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStore } from '../../context/StoreContext';
import { StockBadge } from '../common/StatusBadge';
import { formatINR, getMedicineSuggestions } from '../../utils/helpers';

const QUICK_CHIPS = [
  { label: 'Paracetamol', value: 'Paracetamol' },
  { label: 'Dolo 650', value: 'Dolo 650' },
  { label: 'Fever', value: 'Fever' },
  { label: 'Cold & Cough', value: 'Cold' },
  { label: 'Acidity', value: 'Acidity' },
  { label: 'Azithromycin', value: 'Azithromycin' },
  { label: 'Diabetes', value: 'Diabetes' },
  { label: 'Vitamins', value: 'Vitamins' },
];

function HighlightMatch({ text, query }) {
  const cleanQ = String(query || '').trim();
  if (!cleanQ) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(cleanQ.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-extrabold text-teal-800 bg-teal-50 rounded px-0.5">
        {text.slice(idx, idx + cleanQ.length)}
      </strong>
      {text.slice(idx + cleanQ.length)}
    </>
  );
}

export function HeroSearch({ searchQuery, onSearchChange, onResetFilters, inputRef }) {
  const { medicines, stats, openQuickAsk } = useStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);

  const suggestions = useMemo(
    () => getMedicineSuggestions(medicines, searchQuery, 6),
    [medicines, searchQuery]
  );

  // Close dropdown cleanly on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const scrollToCatalog = () => {
    setTimeout(() => {
      document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleSelectSuggestion = (med) => {
    onResetFilters?.();
    onSearchChange(med.name);
    setDropdownOpen(false);
    setActiveIndex(-1);
    scrollToCatalog();
  };

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    onResetFilters?.();
    setDropdownOpen(false);
    setActiveIndex(-1);
    scrollToCatalog();
  };

  const handleClear = () => {
    onSearchChange('');
    onResetFilters?.();
    setDropdownOpen(false);
    setActiveIndex(-1);
    inputRef?.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (e.key === 'ArrowDown' && dropdownOpen && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }
    if (e.key === 'ArrowUp' && dropdownOpen && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }
    if (e.key === 'Enter') {
      if (dropdownOpen && activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        handleSelectSuggestion(suggestions[activeIndex].medicine);
      } else {
        handleSearchSubmit(e);
      }
    }
  };

  const handleChipClick = (val) => {
    onResetFilters?.();
    onSearchChange(val);
    setDropdownOpen(false);
    scrollToCatalog();
  };

  const showDropdown = dropdownOpen && searchQuery.trim().length >= 1;

  return (
    <section className="relative border-b border-teal-100 bg-gradient-to-b from-[#F0FDFA] via-white to-slate-50">
      {/* Decorative rings isolated inside their own overflow-hidden wrapper so dropdown never clips */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-emerald-100/50 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Pill eyebrow */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-sm ring-1 ring-teal-200">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            <span>Live Stock &amp; OPD Queue • {STORE_CONFIG.tagline}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Check Medicine Stock &amp;{' '}
            <span className="text-teal-700">Live Doctor OPD</span> Before You Visit
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:mt-4 sm:text-base">
            Search by medicine brand, salt composition, or symptom. Instantly view same-salt
            generic substitutes, reserve for 2-hour pickup, or grab your OPD token number online.
          </p>

          {/* Instant Live Search Bar + Autocomplete Dropdown */}
          <div className="mt-7 sm:mt-8">
            <form
              ref={wrapperRef}
              onSubmit={handleSearchSubmit}
              className="relative z-30 mx-auto max-w-2xl text-left"
              role="search"
            >
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 h-5 w-5 text-teal-600" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setDropdownOpen(true);
                    setActiveIndex(-1);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim().length >= 1) setDropdownOpen(true);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Search medicine, salt (e.g. Paracetamol) or symptom (Fever, Acidity)..."
                  className="w-full rounded-2xl border-2 border-teal-200/80 bg-white py-4 pl-12 pr-36 text-sm font-medium text-slate-900 shadow-lg shadow-teal-900/5 transition placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-100 sm:text-base"
                  aria-label="Search medicines by name, salt, or symptom"
                  aria-expanded={showDropdown}
                  aria-autocomplete="list"
                />

                <div className="absolute right-2.5 flex items-center gap-1.5">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClear}
                      aria-label="Clear search"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800 sm:px-4 sm:text-sm"
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* Floating Live Autocomplete Dropdown */}
              {showDropdown && (
                <div
                  role="listbox"
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 animate-fade-in-up"
                >
                  {suggestions.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <span>Matching Medicines ({suggestions.length})</span>
                        <span className="hidden font-semibold normal-case text-slate-400 sm:inline">
                          Click to jump or press Enter
                        </span>
                      </div>

                      <ul className="max-h-[380px] divide-y divide-slate-100 overflow-y-auto">
                        {suggestions.map(({ medicine: med, isSubstitute }, idx) => (
                          <li key={med.id}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={idx === activeIndex}
                              onClick={() => handleSelectSuggestion(med)}
                              onMouseEnter={() => setActiveIndex(idx)}
                              className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                                idx === activeIndex ? 'bg-[#F0FDFA]' : 'hover:bg-slate-50'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-semibold text-slate-900">
                                    <HighlightMatch text={med.name} query={searchQuery} />
                                  </span>
                                  {isSubstitute && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                      <Repeat2 className="h-3 w-3" />
                                      Same-salt alternative
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 truncate text-xs text-slate-500">
                                  <HighlightMatch text={med.salt} query={searchQuery} /> •{' '}
                                  {med.packSize}
                                </p>
                              </div>

                              <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
                                <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                                  {formatINR(med.mrp)}
                                </span>
                                <StockBadge status={med.status} qty={med.stockQty} />
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="flex w-full items-center justify-center gap-1.5 border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold text-teal-800 transition hover:bg-teal-50"
                      >
                        <span>View all results for &ldquo;{searchQuery.trim()}&rdquo;</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    /* Helpful No-Match Fallback */
                    <div className="flex flex-col items-center gap-2.5 px-5 py-6 text-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <SearchX className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          No medicine found for &lsquo;{searchQuery.trim()}&rsquo;
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Our pharmacist can check counter stock or arrange it for you.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const q = searchQuery.trim();
                          setDropdownOpen(false);
                          openQuickAsk(`Ye medicine abhi available hai kya? ${q}`);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
                      >
                        <MessageCircleQuestion className="h-4 w-4" />
                        Ask Pharmacist about &lsquo;{searchQuery.trim()}&rsquo;
                      </button>
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* Quick symptom / salt chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Popular:</span>
              {QUICK_CHIPS.map((chip) => {
                const isActive =
                  searchQuery.trim().toLowerCase() === chip.value.toLowerCase();
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleChipClick(chip.value)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-teal-700 text-white shadow-sm'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50 hover:text-teal-800 hover:ring-teal-200'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Snapshot Stats Pills */}
          <div className="relative z-10 mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="flex items-center justify-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-slate-200/80 transition hover:ring-teal-200"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Pill className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-lg font-extrabold leading-none text-slate-900 tabular-nums">
                  {stats.inStockMeds + stats.lowStockMeds}/{stats.totalMedicines}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">Medicines Available Now</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('doctors')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="flex items-center justify-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-slate-200/80 transition hover:ring-teal-200"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="flex items-center gap-1.5 text-lg font-extrabold leading-none text-slate-900 tabular-nums">
                  {stats.doctorsSitting} Sitting Now
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {stats.totalDoctors} Specialists on Roster
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => openQuickAsk('')}
              className="flex items-center justify-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-slate-200/80 transition hover:ring-teal-200"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <MessageCircleQuestion className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="flex items-center gap-1 text-base font-extrabold leading-none text-slate-900">
                  Ask Pharmacist
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">Upload Rx • Avg reply 5 min</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
