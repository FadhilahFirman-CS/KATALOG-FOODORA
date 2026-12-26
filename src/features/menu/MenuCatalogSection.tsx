import { useMemo } from "react";
import { Coffee, Croissant, CupSoda, Plus, UtensilsCrossed } from "lucide-react";
import { useStorefront } from "../../stores/storefrontStore";
import type { Category, MenuItem, SortOption } from "../../types/foodora";
import { formatRupiah } from "../../utils/format";
import { MenuCard } from "../../components/food/MenuCard";
import { ProductImage } from "../../components/food/ProductImage";
import {
  PuzzlePiece,
  type AssemblyPhase,
} from "../../components/feedback/PuzzlePiece";

interface MenuCatalogSectionProps {
  categories: Category[];
  activeCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
  searchQuery: string;
  onlyAvailable: boolean;
  sortBy: SortOption;
  onResetFilters: () => void;
  onSelectMenu: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  assemblyPhase?: AssemblyPhase;
}

const CATEGORY_ICONS: Record<string, typeof Coffee> = {
  Coffee,
  CupSoda,
  UtensilsCrossed,
  Croissant,
};

export function MenuCatalogSection({
  categories,
  activeCategoryId,
  onCategoryChange,
  searchQuery,
  onlyAvailable,
  sortBy,
  onResetFilters,
  onSelectMenu,
  onQuickAdd,
  assemblyPhase = "complete",
}: MenuCatalogSectionProps) {
  const { menuItems } = useStorefront();

  const popularMenus = useMemo(
    () =>
      menuItems
        .filter((item) => item.isFeatured && item.isAvailable)
        .slice(0, 4),
    [menuItems]
  );

  const filteredMenus = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      const matchCat =
        activeCategoryId === "all" || item.categoryId === activeCategoryId;
      const matchAvail = !onlyAvailable || item.isAvailable;
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.shortDesc.toLowerCase().includes(query) ||
        item.categoryName.toLowerCase().includes(query);
      return matchCat && matchAvail && matchSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "popular") {
      return [...list].sort((a, b) => {
        const scoreA =
          (a.badges.some((b) => b.toLowerCase().includes("best")) ? 2 : 0) +
          (a.isFeatured ? 1 : 0);
        const scoreB =
          (b.badges.some((b) => b.toLowerCase().includes("best")) ? 2 : 0) +
          (b.isFeatured ? 1 : 0);
        return scoreB - scoreA;
      });
    }
    return list;
  }, [activeCategoryId, menuItems, onlyAvailable, searchQuery, sortBy]);

  const [spotlightItem, ...secondaryPopular] = popularMenus;

  return (
    <div id="menu" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-6 sm:px-6 lg:px-8">
      {/* Puzzle Group 4: Compact Category Tiles */}
      <PuzzlePiece
        phase={assemblyPhase}
        slot="center"
        fromX={-28}
        fromY={30}
        fromRotate={-0.7}
        delay={0.48}
      >
        <section aria-label="Kategori Pilihan" className="mb-12">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#49352C]/10 pb-3">
            <h2 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#49352C] sm:text-xl">
              Kategori Sajian
            </h2>
            {activeCategoryId !== "all" && (
              <button
                type="button"
                onClick={() => onCategoryChange("all")}
                className="text-xs font-bold text-[#D97843] underline underline-offset-4"
              >
                Tampilkan semua
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconName] ?? Coffee;
              const isSelected = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onCategoryChange(isSelected ? "all" : cat.id);
                    const target = document.getElementById("katalog-lengkap");
                    target?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`group flex items-center gap-3 rounded-[16px] border p-2.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#49352C] bg-[#49352C] text-[#FFFDF9]"
                      : "border-[#49352C]/10 bg-[#FFFDF9] text-[#49352C] hover:border-[#D97843]/50"
                  }`}
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] bg-[#FAF4EB]">
                    <ProductImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isSelected ? "text-[#E8B86D]" : "text-[#D97843]"
                      }`}
                    />
                    <p className="mt-0.5 truncate font-['Plus_Jakarta_Sans'] text-xs font-bold sm:text-sm">
                      {cat.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </PuzzlePiece>

      {/* Puzzle Group 5: Editorial Curated Popular Spotlight (Asymmetric, Not Duplicate Grid) */}
      {spotlightItem && (
        <PuzzlePiece
          phase={assemblyPhase}
          slot="left"
          fromX={36}
          fromY={34}
          fromRotate={0.9}
          delay={0.66}
        >
          <section aria-label="Menu Unggulan" className="mb-14">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#49352C] sm:text-[28px]">
                Favorit Meja{" "}
                <span className="font-editorial font-normal italic text-[#D97843]">
                  Minggu Ini
                </span>
              </h2>
              <span className="text-xs text-[#766056]">
                Pilihan yang paling sering dipesan ulang oleh tamu kami
              </span>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-12">
              {/* Left Featured Spotlight Card */}
              <article className="grid overflow-hidden rounded-[24px] border border-[#49352C]/10 bg-[#FFFDF9] shadow-[var(--shadow-soft)] sm:grid-cols-12 lg:col-span-7">
                <button
                  type="button"
                  onClick={() => onSelectMenu(spotlightItem)}
                  className="relative aspect-[16/11] bg-[#FAF4EB] text-left sm:col-span-6 sm:aspect-auto"
                >
                  <ProductImage
                    src={spotlightItem.imageUrl}
                    alt={spotlightItem.name}
                    categoryLabel={spotlightItem.categoryName}
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="flex flex-col justify-between p-5 sm:col-span-6 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-editorial text-lg italic text-[#D97843]">
                        01 &mdash; Pilihan Utama
                      </span>
                      <span className="rounded-md bg-[#E8B86D]/35 px-2 py-0.5 text-[10px] font-bold text-[#6D4711]">
                        {spotlightItem.categoryName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectMenu(spotlightItem)}
                      className="mt-2 block text-left"
                    >
                      <h3 className="font-['Plus_Jakarta_Sans'] text-xl font-extrabold leading-snug text-[#49352C] hover:text-[#D97843]">
                        {spotlightItem.name}
                      </h3>
                    </button>
                    <p className="mt-2 text-xs leading-relaxed text-[#766056] sm:text-sm">
                      {spotlightItem.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#49352C]/10 pt-4">
                    <div>
                      <p className="font-['Plus_Jakarta_Sans'] text-lg font-extrabold text-[#49352C]">
                        {formatRupiah(spotlightItem.price)}
                      </p>
                      {spotlightItem.originalPrice && (
                        <p className="text-xs text-[#766056]/70 line-through">
                          {formatRupiah(spotlightItem.originalPrice)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(spotlightItem)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] bg-[#D97843] px-4 py-2 text-xs font-bold text-[#FFFDF9] transition-colors hover:bg-[#B85E2F]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>
              </article>

              {/* Right Numbered Menu Ledger */}
              <div className="flex flex-col justify-between gap-2.5 rounded-[24px] border border-[#49352C]/10 bg-[#FAF4EB] p-4 lg:col-span-5">
                {secondaryPopular.map((item, idx) => (
                  <div
                    key={`ledger-${item.id}`}
                    className="flex items-center gap-3 rounded-[16px] bg-[#FFFDF9] p-2.5 shadow-2xs"
                  >
                    <span className="font-editorial w-6 shrink-0 text-center text-base italic text-[#766056]">
                      0{idx + 2}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectMenu(item)}
                      className="h-14 w-14 shrink-0 overflow-hidden rounded-[12px] bg-[#FAF4EB]"
                    >
                      <ProductImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMenu(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#49352C] hover:text-[#D97843]">
                        {item.name}
                      </p>
                      <p className="text-xs font-bold text-[#766056]">
                        {formatRupiah(item.price)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(item)}
                      aria-label={`Tambah ${item.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#49352C] text-[#FFFDF9] transition-colors hover:bg-[#D97843]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </PuzzlePiece>
      )}

      {/* Puzzle Group 6: Full Menu Catalog + Docked Secondary Navigation Bar */}
      <PuzzlePiece
        phase={assemblyPhase}
        slot="center"
        fromX={-32}
        fromY={42}
        fromRotate={-0.8}
        delay={0.85}
      >
        <section
          id="katalog-lengkap"
          aria-label="Katalog Menu Lengkap"
          className="scroll-mt-40"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#49352C] sm:text-3xl">
                Daftar Menu Lengkap
              </h2>
              <p className="mt-0.5 text-xs text-[#766056] sm:text-sm">
                Ketuk kartu menu untuk memilih varian penyajian atau menambahkan
                catatan khusus.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#49352C]/80 sm:text-sm">
              {filteredMenus.length} dari {menuItems.length} sajian
            </p>
          </div>

          {/* Menu Grid or Empty State */}
          {filteredMenus.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredMenus.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  onSelect={onSelectMenu}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[22px] border border-dashed border-[#49352C]/20 bg-[#FFFDF9] px-6 py-12 text-center">
              <p className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                Belum ada menu yang cocok
              </p>
              <p className="mt-1 text-sm text-[#766056]">
                Coba kata kunci lain atau kembalikan filter ke semua kategori.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-[12px] bg-[#D97843] px-4 py-2 text-xs font-bold text-[#FFFDF9] hover:bg-[#B85E2F]"
              >
                Reset Filter
              </button>
            </div>
          )}
        </section>
      </PuzzlePiece>
    </div>
  );
}
