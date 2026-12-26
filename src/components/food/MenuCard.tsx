import { motion } from "motion/react";
import { Plus } from "lucide-react";
import type { MenuItem } from "../../types/foodora";
import { formatRupiah } from "../../utils/format";
import { ProductImage } from "./ProductImage";

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function MenuCard({ item, onSelect, onQuickAdd }: MenuCardProps) {
  const discountPercent =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : 0;

  return (
    <motion.article
      layout
      whileHover={item.isAvailable ? { y: -3 } : undefined}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`group flex flex-col overflow-hidden rounded-[20px] border border-[#49352C]/10 bg-[#FFFDF9] p-3 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-card-hover)] ${
        item.isAvailable ? "" : "opacity-75"
      }`}
    >
      {/* Image */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#FAF4EB] text-left focus-visible:outline-2 focus-visible:outline-[#D97843]"
      >
        <ProductImage
          src={item.imageUrl}
          alt={item.name}
          categoryLabel={item.categoryName}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {discountPercent > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-lg bg-[#D97843] px-2 py-0.5 text-[11px] font-bold text-[#FFFDF9] shadow-xs">
            Hemat {discountPercent}%
          </span>
        )}

        {!item.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#49352C]/55">
            <span className="rounded-lg bg-[#FFFDF9] px-3 py-1 text-[11px] font-bold tracking-wider text-[#49352C]">
              HABIS
            </span>
          </div>
        )}
      </button>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between px-1 pb-0.5 pt-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#766056]">
              {item.categoryName}
            </span>
            {item.badges.map((badge) => (
              <span
                key={badge}
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                  badge.toLowerCase().includes("best")
                    ? "bg-[#E8B86D]/35 text-[#6D4711]"
                    : badge.toLowerCase().includes("pedas")
                      ? "bg-[#DDA69A]/45 text-[#7B2D20]"
                      : "bg-[#A9B79A]/35 text-[#3B5233]"
                }`}
              >
                {badge}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onSelect(item)}
            className="mt-1 block text-left"
          >
            <h3 className="font-['Plus_Jakarta_Sans'] text-[17px] font-bold leading-snug text-[#49352C] transition-colors group-hover:text-[#D97843]">
              {item.name}
            </h3>
          </button>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#766056] sm:text-[13px]">
            {item.shortDesc}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-4 flex items-end justify-between gap-2 border-t border-[#49352C]/8 pt-3">
          <div>
            <p className="font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#49352C]">
              {formatRupiah(item.price)}
            </p>
            {item.originalPrice && (
              <p className="text-xs text-[#766056]/70 line-through">
                {formatRupiah(item.originalPrice)}
              </p>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={item.isAvailable ? { scale: 0.94 } : undefined}
            disabled={!item.isAvailable}
            onClick={() => onQuickAdd(item)}
            aria-label={`Tambah ${item.name} ke keranjang`}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[12px] px-3.5 py-1.5 text-xs font-bold transition-colors ${
              item.isAvailable
                ? "bg-[#49352C] text-[#FFFDF9] hover:bg-[#D97843]"
                : "cursor-not-allowed bg-[#F5E9D8] text-[#766056]"
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{item.isAvailable ? "Tambah" : "Habis"}</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
