import { useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import type { AdminCategory } from "./types";

interface AdminCategoryManagerProps {
  categories: AdminCategory[];
  canEdit: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminCategoryManager({
  categories,
  canEdit,
  onRefresh,
  onNotify,
}: AdminCategoryManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSortOrder(String(categories.length + 1));
    setImageUrl(
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80"
    );
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: AdminCategory) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setSortOrder(String(cat.sortOrder));
    setImageUrl(cat.imageUrl);
    setIsActive(cat.isActive);
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : "/api/admin/categories";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        slug: slug.trim(),
        sortOrder: Number(sortOrder) || 1,
        imageUrl: imageUrl.trim(),
        isActive,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Gagal menyimpan kategori.");
      return;
    }
    setModalOpen(false);
    await onRefresh();
    onNotify(editingId ? "Kategori diperbarui" : "Kategori ditambahkan");
  };

  const handleToggleActive = async (cat: AdminCategory) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify(`Kategori "${cat.name}" ${!cat.isActive ? "diaktifkan" : "dinonaktifkan"}`);
    }
  };

  const handleDelete = async (cat: AdminCategory) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Gagal menghapus kategori");
      return;
    }
    await onRefresh();
    onNotify(`Kategori "${cat.name}" dihapus`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Kategori Menu
          </h2>
          <p className="text-xs text-[#766056]">
            Perubahan urutan &amp; status otomatis muncul di filter katalog pelanggan
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#D97843] px-4 text-xs font-bold text-[#FFFDF9] hover:bg-[#B85E2F]"
          >
            <Plus className="h-4 w-4" />
            Tambah Kategori
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 shadow-xs"
          >
            <div className="flex items-center gap-3">
              <img
                src={cat.imageUrl}
                alt={cat.name}
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#49352C]">
                  {cat.name}
                </p>
                <p className="text-xs text-[#766056]">
                  Urutan #{cat.sortOrder} · /{cat.slug}
                </p>
                <span
                  className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    cat.isActive
                      ? "bg-[#A9B79A]/30 text-[#4B6142]"
                      : "bg-[#DDA69A]/35 text-[#7B2D20]"
                  }`}
                >
                  {cat.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            </div>

            {canEdit && (
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#49352C]/8 pt-3">
                <button
                  type="button"
                  onClick={() => void handleToggleActive(cat)}
                  className="rounded-lg bg-[#FAF4EB] px-2.5 py-1.5 text-[11px] font-bold text-[#49352C] hover:bg-[#F5E9D8]"
                >
                  {cat.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="rounded-lg border border-[#49352C]/15 p-1.5 text-[#49352C] hover:bg-[#FAF4EB]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(cat)}
                  className="rounded-lg border border-[#DDA69A]/60 p-1.5 text-[#7B2D20] hover:bg-[#DDA69A]/25"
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
          <div className="w-full max-w-md rounded-[24px] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                {editingId ? "Edit Kategori" : "Tambah Kategori"}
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
                <label className="font-bold text-[#49352C]">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingId) {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9\s-]/g, "")
                          .replace(/\s+/g, "-")
                      );
                    }
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#49352C]">Slug</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">Urutan Tampil</label>
                  <input
                    type="number"
                    min={1}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-[#49352C]">URL Gambar</label>
                <input
                  type="text"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>
              <label className="flex items-center gap-2 pt-1 font-semibold text-[#49352C]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#D97843]"
                />
                Aktif di Katalog Publik
              </label>
              {error && (
                <p className="rounded-xl bg-[#DDA69A]/35 px-3 py-2 font-semibold text-[#7B2D20]">
                  {error}
                </p>
              )}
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
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
