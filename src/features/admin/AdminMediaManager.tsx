import { useState } from "react";
import { Star, Trash2, Upload } from "lucide-react";
import { compressImageFileToWebP } from "./imageUtils";
import type { AdminMenuItem, MediaAsset } from "./types";

interface AdminMediaManagerProps {
  media: MediaAsset[];
  menus: AdminMenuItem[];
  canEdit: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminMediaManager({
  media,
  menus,
  canEdit,
  onRefresh,
  onNotify,
}: AdminMediaManagerProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [menuItemId, setMenuItemId] = useState("");
  const [isPrimary, setIsPrimary] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const optimized = await compressImageFileToWebP(file);
    setUrl(optimized.dataUrl);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
    onNotify(`Gambar dioptimasi ke WebP (${optimized.sizeKb} KB)`);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        url: url.trim(),
        menuItemId: menuItemId || null,
        isPrimary,
        mimeType: "image/webp",
      }),
    });
    if (res.ok) {
      setTitle("");
      setUrl("");
      setMenuItemId("");
      await onRefresh();
      onNotify("Foto berhasil ditambahkan ke Galeri Produk");
    } else {
      onNotify("Gagal mengunggah foto");
    }
  };

  const handleSetPrimary = async (asset: MediaAsset) => {
    const res = await fetch(`/api/admin/media/${asset.id}/primary`, {
      method: "PATCH",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Foto utama produk diperbarui");
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    if (!window.confirm(`Hapus aset "${asset.title}"?`)) return;
    const res = await fetch(`/api/admin/media/${asset.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Aset foto dihapus");
    }
  };

  return (
    <div className="space-y-5">
      {canEdit && (
        <form
          onSubmit={handleUploadSubmit}
          className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5 shadow-xs"
        >
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Unggah &amp; Kelola Foto Produk
          </h2>
          <p className="text-xs text-[#766056]">
            File foto otomatis dioptimasi ke format WebP sebelum disimpan
          </p>

          <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul foto produk"
              className="min-h-[40px] rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
            />
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="URL foto atau upload file"
              className="min-h-[40px] rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
            />
            <select
              value={menuItemId}
              onChange={(e) => setMenuItemId(e.target.value)}
              className="min-h-[40px] rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
            >
              <option value="">Tautkan ke Menu (Opsional)</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <label className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#49352C] px-3 font-bold text-[#FFFDF9]">
                <Upload className="h-3.5 w-3.5" />
                Pilih File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                className="min-h-[40px] rounded-xl bg-[#D97843] px-4 font-bold text-[#FFFDF9]"
              >
                Simpan
              </button>
            </div>
          </div>

          <label className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#49352C]">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#D97843]"
            />
            Jadikan foto utama jika ditautkan ke menu
          </label>
        </form>
      )}

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((asset) => (
          <div
            key={asset.id}
            className="overflow-hidden rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] shadow-xs"
          >
            <button
              type="button"
              onClick={() => setPreviewUrl(asset.url)}
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF4EB]"
            >
              <img
                src={asset.url}
                alt={asset.title}
                className="h-full w-full object-cover transition-transform hover:scale-105"
              />
              {asset.isPrimary && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#49352C] px-2 py-0.5 text-[10px] font-bold text-[#FFFDF9]">
                  <Star className="h-2.5 w-2.5 fill-[#E8B86D] text-[#E8B86D]" />
                  Utama
                </span>
              )}
            </button>
            <div className="p-3">
              <p className="truncate text-xs font-bold text-[#49352C]">
                {asset.title}
              </p>
              <p className="text-[10px] text-[#766056]">
                {asset.mimeType} · {asset.fileSizeKb} KB
              </p>
              {canEdit && (
                <div className="mt-2 flex items-center justify-between border-t border-[#49352C]/8 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleSetPrimary(asset)}
                    className="text-[11px] font-bold text-[#D97843] hover:underline"
                  >
                    Set Utama
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(asset)}
                    className="text-[#7B2D20] hover:opacity-75"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {previewUrl && (
        <div
          onClick={() => setPreviewUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352C]/75 p-4"
        >
          <img
            src={previewUrl}
            alt="Preview"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
