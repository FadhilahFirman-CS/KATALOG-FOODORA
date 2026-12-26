import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import type { MenuItem } from "../../types/foodora";
import { formatRupiah } from "../../utils/format";
import { ProductImage } from "./ProductImage";

interface MenuDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    quantity: number,
    variant?: string,
    notes?: string
  ) => void;
}

export function MenuDetailModal({
  item,
  onClose,
  onAddToCart,
}: MenuDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSelectedVariant(item.variants?.options[0] ?? "");
      setNotes("");
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose]);

  const handleConfirm = () => {
    if (!item || !item.isAvailable) return;
    onAddToCart(item, quantity, selectedVariant || undefined, notes);
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#49352C]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] bg-[#FFFDF9] shadow-2xl sm:rounded-[28px]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail menu"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#49352C] shadow-md backdrop-blur-sm transition-transform hover:scale-105"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid md:grid-cols-2">
              {/* Dominant Product Photo */}
              <div className="relative aspect-[4/3] bg-[#FAF4EB] md:aspect-auto md:h-full">
                <ProductImage
                  src={item.imageUrl}
                  alt={item.name}
                  categoryLabel={item.categoryName}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Detail Content */}
              <div className="flex flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D97843]">
                      {item.categoryName}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.isAvailable
                          ? "bg-[#A9B79A]/30 text-[#3B5233]"
                          : "bg-[#DDA69A]/40 text-[#7B2D20]"
                      }`}
                    >
                      {item.isAvailable ? "Tersedia" : "Habis"}
                    </span>
                  </div>

                  <h2
                    id="detail-modal-title"
                    className="mt-2 font-['Plus_Jakarta_Sans'] text-xl font-extrabold text-[#49352C] sm:text-2xl"
                  >
                    {item.name}
                  </h2>

                  <div className="mt-2 flex items-baseline gap-2.5">
                    <span className="font-['Plus_Jakarta_Sans'] text-xl font-extrabold text-[#D97843]">
                      {formatRupiah(item.price)}
                    </span>
                    {item.originalPrice && (
                      <span className="text-sm text-[#766056]/70 line-through">
                        {formatRupiah(item.originalPrice)}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#766056]">
                    {item.description}
                  </p>

                  {/* Variants */}
                  {item.variants && item.variants.options.length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#49352C]">
                        {item.variants.label}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.variants.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedVariant(opt)}
                            className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              selectedVariant === opt
                                ? "bg-[#49352C] text-[#FFFDF9]"
                                : "border border-[#49352C]/15 bg-[#FAF4EB] text-[#49352C] hover:border-[#D97843]"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  <div className="mt-4">
                    <label
                      htmlFor="item-notes"
                      className="block text-xs font-bold uppercase tracking-wider text-[#49352C]"
                    >
                      Catatan Pesanan (Opsional)
                    </label>
                    <input
                      id="item-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: es sedikit, pisah sambal..."
                      className="mt-1.5 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-2.5 text-sm text-[#49352C] placeholder:text-[#766056]/60 focus:border-[#D97843] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Quantity & Add CTA */}
                <div className="mt-6 flex items-center gap-3 border-t border-[#49352C]/10 pt-4">
                  <div className="flex items-center rounded-2xl border border-[#49352C]/15 bg-[#FAF4EB] p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Kurangi jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#49352C] hover:bg-[#FFFDF9]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[28px] text-center text-sm font-bold text-[#49352C]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Tambah jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#49352C] hover:bg-[#FFFDF9]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={item.isAvailable ? { scale: 0.96 } : undefined}
                    disabled={!item.isAvailable}
                    onClick={handleConfirm}
                    className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-colors ${
                      item.isAvailable
                        ? "bg-[#D97843] text-[#FFFDF9] hover:bg-[#B85E2F]"
                        : "cursor-not-allowed bg-[#F5E9D8] text-[#766056]"
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {item.isAvailable
                        ? `Tambah · ${formatRupiah(item.price * quantity)}`
                        : "Menu Habis"}
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
