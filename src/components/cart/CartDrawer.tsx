import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Info,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "../../stores/cartStore";
import { useStorefront } from "../../stores/storefrontStore";
import {
  buildWhatsAppOrderUrl,
  formatRupiah,
} from "../../utils/format";

interface CartDrawerProps {
  onOrderCreated: (orderCode: string) => void;
}

export function CartDrawer({ onOrderCreated }: CartDrawerProps) {
  const {
    items,
    totalCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const { restaurant, refreshStorefront } = useStorefront();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<"Dine-In" | "Takeaway">("Dine-In");
  const [tableOrAddress, setTableOrAddress] = useState("");
  const [generalNotes, setGeneralNotes] = useState("");
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastOrderUrl, setLastOrderUrl] = useState<{
    code: string;
    url: string;
  } | null>(null);

  const isCafeClosed = restaurant.isCafeOpen === false;
  const finalTotal = Math.max(0, subtotal - promoDiscount);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  const handleApplyPromo = async () => {
    setPromoFeedback(null);
    if (!promoCodeInput.trim()) {
      setPromoDiscount(0);
      return;
    }
    try {
      const res = await fetch("/api/public/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCodeInput.trim(), subtotal }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        discountAmount?: number;
        promoName?: string;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        setPromoDiscount(0);
        setPromoFeedback(data.error ?? "Kode promo tidak berlaku.");
        return;
      }
      setPromoDiscount(data.discountAmount ?? 0);
      setPromoFeedback(
        `Promo "${data.promoName}" aktif (-${formatRupiah(data.discountAmount ?? 0)})`
      );
    } catch {
      setPromoFeedback("Gagal memvalidasi kode promo.");
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isCafeClosed) {
      setErrorMsg("Maaf, cafe sedang tutup dan tidak menerima pesanan saat ini.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Keranjang masih kosong. Pilih menu terlebih dahulu.");
      return;
    }

    const unavailable = items.find((entry) => !entry.menuItem.isAvailable);
    if (unavailable) {
      setErrorMsg(`Menu "${unavailable.menuItem.name}" sedang habis.`);
      return;
    }

    if (!customerName.trim()) {
      setErrorMsg("Mohon isi nama pemesan agar mudah dipanggil.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/public/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          orderType,
          tableOrAddress: tableOrAddress.trim(),
          notes: generalNotes.trim(),
          promoCode: promoCodeInput.trim() || null,
          items: items.map((entry) => ({
            menuItemId: entry.menuItem.id,
            quantity: entry.quantity,
            variant: entry.selectedVariant ?? null,
            notes: entry.notes ?? null,
          })),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        order?: { orderCode: string; totalAmount: number };
      };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error ?? "Gagal mengirim pesanan ke server.");
        return;
      }

      const orderCode = data.order.orderCode;
      const waUrl = buildWhatsAppOrderUrl({
        whatsappNumber: restaurant.whatsappNumber,
        orderCode,
        restaurantName: restaurant.name,
        customerName,
        orderType,
        tableOrAddress,
        items: items.map((entry) => ({
          name: entry.menuItem.name,
          variant: entry.selectedVariant,
          quantity: entry.quantity,
          unitPrice: entry.menuItem.price,
          notes: entry.notes,
        })),
        subtotal: data.order.totalAmount,
        generalNotes,
      });

      setLastOrderUrl({ code: orderCode, url: waUrl });
      onOrderCreated(orderCode);
      void refreshStorefront();
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch {
      setErrorMsg("Koneksi server gagal. Pastikan server backend aktif.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDrawer}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-[#49352C]/50 backdrop-blur-xs"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-[#FFFDF9] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#49352C]/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5E9D8] text-[#D97843]">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="cart-drawer-title"
                    className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#49352C]"
                  >
                    Keranjang Pesanan
                  </h2>
                  <p className="text-xs text-[#766056]">{totalCount} item dipilih</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup keranjang"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E9D8] text-[#49352C] hover:bg-[#E8B86D]/40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F5E9D8] text-[#D97843]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mt-4 font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#766056]">
                    Pilih kopi, pastry, atau makanan favoritmu dari katalog untuk
                    mulai menyusun pesanan.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Items */}
                  <ul className="space-y-3">
                    {items.map((entry) => (
                      <li
                        key={entry.key}
                        className="flex gap-3 rounded-2xl border border-[#49352C]/10 bg-[#FAF4EB] p-3"
                      >
                        <img
                          src={entry.menuItem.imageUrl}
                          alt={entry.menuItem.name}
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#49352C]">
                              {entry.menuItem.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeItem(entry.key)}
                              aria-label={`Hapus ${entry.menuItem.name}`}
                              className="text-[#766056] hover:text-[#B85E2F]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {entry.selectedVariant && (
                            <p className="text-[11px] font-medium text-[#766056]">
                              Varian: {entry.selectedVariant}
                            </p>
                          )}
                          {entry.notes && (
                            <p className="text-[11px] italic text-[#766056]">
                              &ldquo;{entry.notes}&rdquo;
                            </p>
                          )}

                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#D97843]">
                              {formatRupiah(entry.menuItem.price * entry.quantity)}
                            </span>

                            <div className="flex items-center gap-1 rounded-xl bg-[#FFFDF9] p-0.5 shadow-2xs">
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.key, -1)}
                                aria-label="Kurangi jumlah"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#49352C] hover:bg-[#F5E9D8]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[20px] text-center text-xs font-bold text-[#49352C]">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.key, 1)}
                                aria-label="Tambah jumlah"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#49352C] hover:bg-[#F5E9D8]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Order Form */}
                  <form
                    id="cart-checkout-form"
                    onSubmit={handleCheckout}
                    className="space-y-3 border-t border-[#49352C]/10 pt-4"
                  >
                    <div>
                      <label
                        htmlFor="customer-name"
                        className="block text-xs font-bold text-[#49352C]"
                      >
                        Nama Pemesan *
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Masukkan nama Anda"
                        className="mt-1 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-2.5 text-sm text-[#49352C] focus:border-[#D97843] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-[#49352C]">
                        Tipe Pesanan
                      </span>
                      <div className="mt-1.5 grid grid-cols-2 gap-2">
                        {(["Dine-In", "Takeaway"] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setOrderType(type)}
                            className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                              orderType === type
                                ? "bg-[#49352C] text-[#FFFDF9]"
                                : "border border-[#49352C]/15 bg-[#FAF4EB] text-[#49352C]"
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="table-info"
                        className="block text-xs font-bold text-[#49352C]"
                      >
                        {orderType === "Dine-In"
                          ? "Nomor Meja (Opsional)"
                          : "Jam Pengambilan (Opsional)"}
                      </label>
                      <input
                        id="table-info"
                        type="text"
                        value={tableOrAddress}
                        onChange={(e) => setTableOrAddress(e.target.value)}
                        placeholder={
                          orderType === "Dine-In"
                            ? "Contoh: Meja 04"
                            : "Contoh: Ambil jam 16.30"
                        }
                        className="mt-1 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-2.5 text-sm text-[#49352C] focus:border-[#D97843] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-phone"
                        className="block text-xs font-bold text-[#49352C]"
                      >
                        No. WhatsApp / Telepon (Opsional)
                      </label>
                      <input
                        id="customer-phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Contoh: 0812xxxx"
                        className="mt-1 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-2.5 text-sm text-[#49352C] focus:border-[#D97843] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="promo-code"
                        className="block text-xs font-bold text-[#49352C]"
                      >
                        Kode Promo (Opsional)
                      </label>
                      <div className="mt-1 flex gap-2">
                        <input
                          id="promo-code"
                          type="text"
                          value={promoCodeInput}
                          onChange={(e) => setPromoCodeInput(e.target.value)}
                          placeholder="Contoh: MORNING12"
                          className="w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-2 text-sm uppercase text-[#49352C] focus:border-[#D97843] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="shrink-0 rounded-xl bg-[#49352C] px-3.5 py-2 text-xs font-bold text-[#FFFDF9] hover:bg-[#3A2820]"
                        >
                          Pakai
                        </button>
                      </div>
                      {promoFeedback && (
                        <p
                          className={`mt-1 text-[11px] font-semibold ${
                            promoDiscount > 0 ? "text-[#4B6142]" : "text-[#B85E2F]"
                          }`}
                        >
                          {promoFeedback}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="general-notes"
                        className="block text-xs font-bold text-[#49352C]"
                      >
                        Catatan Tambahan (Opsional)
                      </label>
                      <input
                        id="general-notes"
                        type="text"
                        value={generalNotes}
                        onChange={(e) => setGeneralNotes(e.target.value)}
                        placeholder="Contoh: minta alat makan"
                        className="mt-1 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-2.5 text-sm text-[#49352C] focus:border-[#D97843] focus:outline-none"
                      />
                    </div>
                  </form>

                  {/* WhatsApp Confirmation Notice (PRD 6.3 & 12) */}
                  <div className="flex gap-2.5 rounded-2xl bg-[#F5E9D8] p-3 text-xs text-[#49352C]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D97843]" />
                    <p>
                      Setelah menekan tombol kirim, Anda masih perlu mengirim pesan
                      WhatsApp yang terbuka dan menunggu konfirmasi dari restoran.
                    </p>
                  </div>

                  {errorMsg && (
                    <p className="rounded-xl bg-[#DDA69A]/35 px-3 py-2 text-xs font-semibold text-[#7B2D20]">
                      {errorMsg}
                    </p>
                  )}

                  {lastOrderUrl && (
                    <div className="rounded-2xl border border-[#4B6142]/30 bg-[#A9B79A]/25 p-3 text-xs text-[#3B5233]">
                      <p className="font-bold">
                        Ringkasan siap ({lastOrderUrl.code})!
                      </p>
                      <a
                        href={lastOrderUrl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block font-bold underline"
                      >
                        Buka ulang tautan WhatsApp &rarr;
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="border-t border-[#49352C]/10 bg-[#FFFDF9] p-5">
                {isCafeClosed && (
                  <p className="mb-3 rounded-xl bg-[#DDA69A]/35 px-3 py-2 text-xs font-semibold text-[#7B2D20]">
                    Cafe sedang tutup. Pemesanan sementara dinonaktifkan.
                  </p>
                )}
                {promoDiscount > 0 && (
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold text-[#4B6142]">
                    <span>Diskon Promo</span>
                    <span>-{formatRupiah(promoDiscount)}</span>
                  </div>
                )}
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-[#766056]">
                    Total Pembayaran
                  </span>
                  <span className="font-['Plus_Jakarta_Sans'] text-xl font-extrabold text-[#49352C]">
                    {formatRupiah(finalTotal)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="min-h-[48px] rounded-2xl border border-[#49352C]/15 px-4 text-xs font-bold text-[#766056] hover:bg-[#F5E9D8]"
                  >
                    Kosongkan
                  </button>
                  <button
                    type="submit"
                    form="cart-checkout-form"
                    disabled={isSubmitting || isCafeClosed}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#4B6142] px-4 py-3 text-sm font-bold text-[#FFFDF9] shadow-sm transition-colors hover:bg-[#3c4f34] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {isSubmitting ? "Memproses..." : "Kirim Pesanan"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
