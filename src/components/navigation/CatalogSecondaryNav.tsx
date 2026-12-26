import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Category, SortOption } from "../../types/foodora";

interface CatalogSecondaryNavProps {
  categories: Category[];
  activeCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onlyAvailable: boolean;
  onOnlyAvailableChange: (value: boolean) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  onResetFilters: () => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  recommended: "Rekomendasi",
  "price-asc": "Harga Terendah",
  "price-desc": "Harga Tertinggi",
  popular: "Terpopuler",
};

export function CatalogSecondaryNav({
  categories,
  activeCategoryId,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onlyAvailable,
  onOnlyAvailableChange,
  sortBy,
  onSortChange,
  onResetFilters,
}: CatalogSecondaryNavProps) {
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  const activeFilterCount =
    (onlyAvailable ? 1 : 0) + (sortBy !== "recommended" ? 1 : 0);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSortMenuOpen(false);
        setMobileFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const scrollToCatalog = () => {
    const el = document.getElementById("katalog-lengkap");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-2.5 sm:px-6 lg:px-8">
      <nav
        aria-label="Navigasi Katalog Menu"
        className="rounded-[18px] border border-[#49352C]/12 bg-[#FFFDF9] px-3 py-2 shadow-[0_6px_18px_-10px_rgba(73,53,44,0.12)] sm:px-4"
      >
        {/* Row 1 (Mobile: Search + Filter button) / Desktop: Single Compact Row */}
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
          {/* Search + Mobile Filter Trigger */}
          <div className="flex items-center gap-2 lg:shrink-0">
            <div className="relative flex-1 lg:w-56 xl:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766056]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    scrollToCatalog();
                  }
                }}
                placeholder="Cari menu..."
                aria-label="Cari menu"
                className="min-h-[44px] w-full rounded-[14px] border border-[#49352C]/12 bg-[#FAF4EB]/70 pl-9 pr-8 text-sm text-[#49352C] placeholder:text-[#766056]/75 transition-colors focus:border-[#D97843] focus:bg-[#FFFDF9] focus:outline-none lg:min-h-[40px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#766056] hover:bg-[#F5E9D8] hover:text-[#49352C]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Filter Button (<768px) */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              aria-label="Buka filter dan urutkan"
              className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[14px] border px-3.5 text-xs font-semibold transition-colors md:hidden ${
                activeFilterCount > 0
                  ? "border-[#D97843] bg-[#D97843]/10 text-[#D97843]"
                  : "border-[#49352C]/15 bg-[#FFFDF9] text-[#49352C]"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D97843] px-1 text-[10px] font-bold text-[#FFFDF9]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Category Pill Navigation (Horizontal Scroll when narrow) */}
          <div className="scrollbar-hide flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
            <button
              type="button"
              onClick={() => {
                onCategoryChange("all");
                scrollToCatalog();
              }}
              aria-pressed={activeCategoryId === "all"}
              className={`min-h-[40px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                activeCategoryId === "all"
                  ? "bg-[#49352C] text-[#FFFDF9]"
                  : "text-[#49352C] hover:bg-[#F5E9D8]"
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => {
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={`sec-nav-${cat.id}`}
                  type="button"
                  onClick={() => {
                    onCategoryChange(cat.id);
                    scrollToCatalog();
                  }}
                  aria-pressed={isActive}
                  className={`min-h-[40px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                    isActive
                      ? "bg-[#49352C] text-[#FFFDF9]"
                      : "text-[#49352C] hover:bg-[#F5E9D8]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Desktop & Tablet Controls: Tersedia Saja + Sorting Dropdown */}
          <div className="hidden shrink-0 items-center justify-end gap-2 md:flex">
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[14px] border border-[#49352C]/12 bg-[#FAF4EB]/60 px-3 py-1.5 text-xs font-semibold text-[#49352C] transition-colors hover:bg-[#F5E9D8]">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => onOnlyAvailableChange(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#D97843]"
              />
              <span>Tersedia Saja</span>
            </label>

            {/* Custom Animated Sort Dropdown */}
            <div className="relative" ref={sortDropdownRef}>
              <button
                type="button"
                onClick={() => setSortMenuOpen((prev) => !prev)}
                aria-expanded={sortMenuOpen}
                aria-haspopup="listbox"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[14px] border border-[#49352C]/12 bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#49352C] transition-colors hover:border-[#D97843]"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#D97843]" />
                <span>{SORT_LABELS[sortBy]}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#766056] transition-transform duration-200 ${
                    sortMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {sortMenuOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    role="listbox"
                    aria-label="Urutkan menu"
                    className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-2xl border border-[#49352C]/12 bg-[#FFFDF9] p-1.5 shadow-xl"
                  >
                    {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => {
                      const selected = sortBy === option;
                      return (
                        <li key={option}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              onSortChange(option);
                              setSortMenuOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                              selected
                                ? "bg-[#F5E9D8] text-[#D97843]"
                                : "text-[#49352C] hover:bg-[#FAF4EB]"
                            }`}
                          >
                            <span>{SORT_LABELS[option]}</span>
                            {selected && <Check className="h-3.5 w-3.5" />}
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Filter Drawer / Popover */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFilterOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Filter dan Urutkan Menu"
            className="fixed inset-0 z-50 flex items-end bg-[#49352C]/45 backdrop-blur-xs md:hidden"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-t-[26px] bg-[#FFFDF9] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
                <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                  Filter &amp; Urutkan
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Tutup filter"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E9D8] text-[#49352C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-5">
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-2xl border border-[#49352C]/10 bg-[#FAF4EB] px-4 py-3 text-sm font-semibold text-[#49352C]">
                  <span>Hanya tampilkan menu tersedia</span>
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => onOnlyAvailableChange(e.target.checked)}
                    className="h-4 w-4 accent-[#D97843]"
                  />
                </label>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#766056]">
                    Urutkan Berdasarkan
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                      <button
                        key={`mob-${option}`}
                        type="button"
                        onClick={() => onSortChange(option)}
                        className={`min-h-[44px] rounded-2xl px-3 py-2 text-xs font-semibold transition-colors ${
                          sortBy === option
                            ? "bg-[#49352C] text-[#FFFDF9]"
                            : "border border-[#49352C]/12 bg-[#FFFDF9] text-[#49352C]"
                        }`}
                      >
                        {SORT_LABELS[option]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetFilters();
                      setMobileFilterOpen(false);
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-[#49352C]/15 px-4 text-xs font-bold text-[#766056]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="min-h-[46px] flex-1 rounded-2xl bg-[#D97843] px-4 text-sm font-bold text-[#FFFDF9]"
                  >
                    Terapkan
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
