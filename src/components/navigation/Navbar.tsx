import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "../../stores/cartStore";
import { useStorefront } from "../../stores/storefrontStore";
import type { Category, SortOption } from "../../types/foodora";
import { CatalogSecondaryNav } from "./CatalogSecondaryNav";

const NAV_LINKS = [
  { label: "Beranda", href: "#home" },
  { label: "Menu", href: "#katalog-lengkap" },
  { label: "Cerita", href: "#about" },
  { label: "Lokasi", href: "#contact" },
];

export interface NavbarCatalogFilterProps {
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

interface NavbarProps {
  catalogFilter: NavbarCatalogFilterProps;
}

export function Navbar({ catalogFilter }: NavbarProps) {
  const { totalCount, openDrawer } = useCart();
  const { restaurant } = useStorefront();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const nowHour = new Date().getHours();
  const isWithinHours =
    nowHour >= restaurant.openHour && nowHour < restaurant.closeHour;
  const isOpen = restaurant.isCafeOpen !== false && isWithinHours;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          isScrolled
            ? "border-b border-[#49352C]/10 bg-[#FFFDF9]/95 shadow-[0_6px_20px_-12px_rgba(73,53,44,0.16)] backdrop-blur-md"
            : "border-b border-transparent bg-[#F5E9D8]/90 backdrop-blur-xs"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <a href="#home" className="flex items-center gap-2.5 focus:outline-none">
            <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#49352C] text-xs font-extrabold tracking-wider text-[#FFFDF9]">
              FD
            </div>
            <div className="leading-tight">
              <span className="block font-['Plus_Jakarta_Sans'] text-[15px] font-extrabold tracking-tight text-[#49352C] sm:text-base">
                FOODORA
              </span>
              <span className="block max-w-[150px] truncate text-[11px] font-medium text-[#766056] sm:max-w-none">
                {restaurant.name}
              </span>
            </div>
          </a>

          {/* Desktop Editorial Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-[#49352C]/85 transition-colors hover:text-[#D97843] focus-visible:outline-2 focus-visible:outline-[#D97843]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex ${
                isOpen
                  ? "border-[#4B6142]/20 bg-[#A9B79A]/20 text-[#3B5233]"
                  : "border-[#7B3427]/20 bg-[#DDA69A]/25 text-[#7B3427]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOpen ? "bg-[#4B6142]" : "bg-[#B85E2F]"
                }`}
              />
              {isOpen ? "Buka" : "Tutup"}
            </span>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={openDrawer}
              aria-label={`Buka keranjang (${totalCount} item)`}
              className="relative inline-flex min-h-[42px] items-center gap-2 rounded-[14px] bg-[#49352C] px-3.5 py-2 text-xs font-bold text-[#FFFDF9] transition-colors hover:bg-[#D97843] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#49352C] sm:px-4 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Pesanan</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-[#FFFDF9] px-1.5 text-[11px] font-extrabold text-[#49352C]">
                {totalCount}
              </span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[14px] border border-[#49352C]/15 bg-[#FFFDF9] text-[#49352C] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* Sticky Search & Filter Bar docked inside Navbar */}
        <CatalogSecondaryNav {...catalogFilter} />
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#49352C]/40 backdrop-blur-xs md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-72 flex-col justify-between bg-[#FFFDF9] p-6 shadow-2xl"
              aria-label="Menu Mobile"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-4">
                  <div>
                    <p className="font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#49352C]">
                      FOODORA
                    </p>
                    <p className="text-xs text-[#766056]">{restaurant.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Tutup menu navigasi"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E9D8] text-[#49352C]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="mt-5 flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3.5 py-3 text-sm font-semibold text-[#49352C] transition-colors hover:bg-[#F5E9D8]"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-[#49352C]/10 bg-[#FAF4EB] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#766056]">
                  Jam Buka Hari Ini
                </p>
                <p className="mt-1 text-sm font-bold text-[#49352C]">
                  {restaurant.openingHours}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#4B6142]">
                  {isOpen ? "• Sedang melayani pesanan" : "• Saat ini tutup"}
                </p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
