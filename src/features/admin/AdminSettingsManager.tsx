import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import type { CafeSettings } from "./types";

interface AdminSettingsManagerProps {
  settings: CafeSettings | null;
  canEdit: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminSettingsManager({
  settings,
  canEdit,
  onRefresh,
  onNotify,
}: AdminSettingsManagerProps) {
  const [form, setForm] = useState<CafeSettings | null>(settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        await onRefresh();
        onNotify("Pengaturan cafe disimpan & disinkronkan");
      } else {
        onNotify("Gagal menyimpan pengaturan cafe");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#49352C]/10 pb-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Pengaturan Informasi &amp; Operasional Cafe
          </h2>
          <p className="text-xs text-[#766056]">
            Jika status cafe diubah menjadi Tutup, pelanggan tidak dapat checkout
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#49352C]/15 bg-[#FAF4EB] px-4 py-2 text-xs font-bold text-[#49352C]">
          <input
            type="checkbox"
            disabled={!canEdit}
            checked={form.isCafeOpen}
            onChange={(e) =>
              setForm((prev) =>
                prev ? { ...prev, isCafeOpen: e.target.checked } : prev
              )
            }
            className="h-4 w-4 accent-[#4B6142]"
          />
          <span>
            Status Cafe: {form.isCafeOpen ? "Buka (Menerima Pesanan)" : "Tutup"}
          </span>
        </label>
      </div>

      <div className="grid gap-4 text-xs sm:grid-cols-2">
        <div>
          <label className="font-bold text-[#49352C]">Nama Cafe</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">URL Logo (Opsional)</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="font-bold text-[#49352C]">Deskripsi Cafe</label>
          <textarea
            rows={2}
            disabled={!canEdit}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] p-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">Alamat</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">Nomor WhatsApp</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm({ ...form, whatsappNumber: e.target.value })
            }
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">Jam Operasional</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.openingHours}
            onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">Informasi Layanan</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.serviceInfo}
            onChange={(e) => setForm({ ...form, serviceInfo: e.target.value })}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">Instagram Handle</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.instagramHandle}
            onChange={(e) =>
              setForm({ ...form, instagramHandle: e.target.value })
            }
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
        <div>
          <label className="font-bold text-[#49352C]">TikTok Handle</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.tiktokHandle}
            onChange={(e) => setForm({ ...form, tiktokHandle: e.target.value })}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
          />
        </div>
      </div>

      {canEdit && (
        <div className="flex justify-end border-t border-[#49352C]/10 pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D97843] px-5 text-xs font-bold text-[#FFFDF9] hover:bg-[#B85E2F]"
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      )}
    </form>
  );
}
