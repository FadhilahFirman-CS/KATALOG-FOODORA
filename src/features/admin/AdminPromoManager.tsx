import { useState } from "react";
import { Plus, Tag, Trash2, X } from "lucide-react";
import { formatRupiah } from "../../utils/format";
import type {
  AdminCategory,
  AdminMenuItem,
  AdminPromotion,
  DiscountType,
  PromoTargetType,
} from "./types";

interface AdminPromoManagerProps {
  promotions: AdminPromotion[];
  categories: AdminCategory[];
  menus: AdminMenuItem[];
  canEdit: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminPromoManager({
  promotions,
  categories,
  menus,
  canEdit,
  onRefresh,
  onNotify,
}: AdminPromoManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [badge, setBadge] = useState("PROMO");
  const [subtitle, setSubtitle] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("20");
  const [targetType, setTargetType] = useState<PromoTargetType>("ALL");
  const [targetId, setTargetId] = useState("");
  const [minTransaction, setMinTransaction] = useState("0");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [endsAt, setEndsAt] = useState(() =>
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [isActive, setIsActive] = useState(true);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setCode("");
    setBadge("DISKON SPESIAL");
    setSubtitle("");
    setDiscountType("PERCENTAGE");
    setDiscountValue("20");
    setTargetType("ALL");
    setTargetId("");
    setMinTransaction("0");
    setUsageLimit("");
    setStartsAt(new Date().toISOString().slice(0, 10));
    setEndsAt(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (p: AdminPromotion) => {
    setEditingId(p.id);
    setName(p.name);
    setCode(p.code ?? "");
    setBadge(p.badge);
    setSubtitle(p.subtitle);
    setDiscountType(p.discountType);
    setDiscountValue(String(p.discountValue));
    setTargetType(p.targetType);
    setTargetId(p.targetId ?? "");
    setMinTransaction(String(p.minTransaction));
    setUsageLimit(p.usageLimit !== null ? String(p.usageLimit) : "");
    setStartsAt(p.startsAt.slice(0, 10));
    setEndsAt(p.endsAt.slice(0, 10));
    setIsActive(p.isActive);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId
      ? `/api/admin/promotions/${editingId}`
      : "/api/admin/promotions";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        code: code.trim() ? code.trim().toUpperCase() : null,
        badge: badge.trim() || "PROMO",
        subtitle: subtitle.trim(),
        discountType,
        discountValue: Math.max(0, Number(discountValue) || 0),
        targetType,
        targetId: targetType === "ALL" ? null : targetId || null,
        minTransaction: Math.max(0, Number(minTransaction) || 0),
        usageLimit: usageLimit.trim() ? Math.max(1, Number(usageLimit)) : null,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(`${endsAt}T23:59:59`).toISOString(),
        isActive,
      }),
    });

    if (res.ok) {
      setModalOpen(false);
      await onRefresh();
      onNotify(editingId ? "Promosi diperbarui" : "Promosi baru dibuat");
    } else {
      onNotify("Gagal menyimpan promosi");
    }
  };

  const handleToggle = async (p: AdminPromotion) => {
    const res = await fetch(`/api/admin/promotions/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify(`Promo "${p.name}" ${!p.isActive ? "diaktifkan" : "dinonaktifkan"}`);
    }
  };

  const handleDelete = async (p: AdminPromotion) => {
    if (!window.confirm(`Hapus promosi "${p.name}"?`)) return;
    const res = await fetch(`/api/admin/promotions/${p.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Promosi dihapus");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Manajemen Diskon &amp; Promosi
          </h2>
          <p className="text-xs text-[#766056]">
            Semua diskon dihitung &amp; divalidasi oleh backend saat katalog &amp; checkout
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#D97843] px-4 text-xs font-bold text-[#FFFDF9] hover:bg-[#B85E2F]"
          >
            <Plus className="h-4 w-4" />
            Buat Promosi
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {promotions.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8B86D]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#8A5A10]">
                  <Tag className="h-3 w-3" />
                  {p.badge}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    p.isActive
                      ? "bg-[#A9B79A]/30 text-[#4B6142]"
                      : "bg-[#DDA69A]/35 text-[#7B2D20]"
                  }`}
                >
                  {p.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <h3 className="mt-2 font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                {p.name}
              </h3>
              {p.subtitle && (
                <p className="mt-1 text-xs text-[#766056]">{p.subtitle}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#49352C]">
                <span className="rounded-lg bg-[#FAF4EB] px-2.5 py-1">
                  {p.discountType === "PERCENTAGE"
                    ? `Diskon ${p.discountValue}%`
                    : p.discountType === "FIXED"
                      ? `Potongan ${formatRupiah(p.discountValue)}`
                      : `Harga Khusus ${formatRupiah(p.discountValue)}`}
                </span>
                <span className="rounded-lg bg-[#FAF4EB] px-2.5 py-1">
                  Target: {p.targetType}
                </span>
                {p.code && (
                  <span className="rounded-lg bg-[#49352C] px-2.5 py-1 text-[#FFFDF9]">
                    Kode: {p.code}
                  </span>
                )}
              </div>
              <p className="mt-2 text-[11px] text-[#766056]">
                Periode: {p.startsAt.slice(0, 10)} s/d {p.endsAt.slice(0, 10)} ·
                Terpakai {p.usageCount}
                {p.usageLimit ? `/${p.usageLimit}` : ""}
              </p>
            </div>

            {canEdit && (
              <div className="mt-4 flex justify-end gap-2 border-t border-[#49352C]/8 pt-3">
                <button
                  type="button"
                  onClick={() => void handleToggle(p)}
                  className="rounded-lg bg-[#FAF4EB] px-3 py-1.5 text-xs font-bold text-[#49352C]"
                >
                  {p.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="rounded-lg border border-[#49352C]/15 px-3 py-1.5 text-xs font-bold text-[#49352C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(p)}
                  className="rounded-lg border border-[#DDA69A]/60 p-1.5 text-[#7B2D20]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352C]/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                {editingId ? "Edit Promosi" : "Buat Promosi Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF4EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#49352C]">Nama Promo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#49352C]">
                    Kode Promo (Kosongkan = Otomatis)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="cth: HEMAT20"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3 uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">Badge</label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#49352C]">Jenis Diskon</label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as DiscountType)
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  >
                    <option value="PERCENTAGE">Persentase (%)</option>
                    <option value="FIXED">Nominal Rupiah (Rp)</option>
                    <option value="SPECIAL_PRICE">Harga Promo Khusus</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">Nilai Diskon</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#49352C]">Target Promo</label>
                  <select
                    value={targetType}
                    onChange={(e) => {
                      const next = e.target.value as PromoTargetType;
                      setTargetType(next);
                      if (next === "CATEGORY") setTargetId(categories[0]?.id ?? "");
                      else if (next === "PRODUCT") setTargetId(menus[0]?.id ?? "");
                      else setTargetId("");
                    }}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  >
                    <option value="ALL">Semua Menu</option>
                    <option value="CATEGORY">Kategori Tertentu</option>
                    <option value="PRODUCT">Produk Tertentu</option>
                  </select>
                </div>
                {targetType !== "ALL" && (
                  <div>
                    <label className="font-bold text-[#49352C]">Pilih Target</label>
                    <select
                      value={targetId}
                      onChange={(e) => setTargetId(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                    >
                      {targetType === "CATEGORY"
                        ? categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))
                        : menus.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#49352C]">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">
                    Tanggal Berakhir
                  </label>
                  <input
                    type="date"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#49352C]">
                    Min. Transaksi (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minTransaction}
                    onChange={(e) => setMinTransaction(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">
                    Batas Penggunaan (Opsional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="Tanpa batas"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 pt-1 font-semibold text-[#49352C]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#D97843]"
                />
                Aktifkan Promosi
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[40px] rounded-xl border border-[#49352C]/15 px-4 font-bold text-[#766056]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl bg-[#D97843] px-5 font-bold text-[#FFFDF9]"
                >
                  Simpan Promo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
