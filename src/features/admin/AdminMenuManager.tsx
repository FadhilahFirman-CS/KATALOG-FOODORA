import { useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { formatRupiah } from "../../utils/format";
import { compressImageFileToWebP } from "./imageUtils";
import type { AdminCategory, AdminMenuItem, StockStatus } from "./types";

interface AdminMenuManagerProps {
  menus: AdminMenuItem[];
  categories: AdminCategory[];
  canEdit: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

interface MenuFormState {
  id?: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDesc: string;
  description: string;
  price: string;
  originalPrice: string;
  imageUrl: string;
  variantLabel: string;
  variantOptions: string;
  stockStatus: StockStatus;
  isUnlimitedStock: boolean;
  stockCount: string;
  isPublished: boolean;
  isFeatured: boolean;
  badges: string;
}

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export function AdminMenuManager({
  menus,
  categories,
  canEdit,
  onRefresh,
  onNotify,
}: AdminMenuManagerProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<MenuFormState>({
    name: "",
    slug: "",
    categoryId: categories[0]?.id ?? "",
    shortDesc: "",
    description: "",
    price: "25000",
    originalPrice: "",
    imageUrl: "",
    variantLabel: "Pilihan",
    variantOptions: "",
    stockStatus: "READY",
    isUnlimitedStock: true,
    stockCount: "20",
    isPublished: true,
    isFeatured: false,
    badges: "",
  });

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menus.filter((m) => {
      if (categoryFilter !== "all" && m.categoryId !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q) ||
        m.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [menus, search, categoryFilter]);

  const openCreateModal = () => {
    setFormError(null);
    setForm({
      name: "",
      slug: "",
      categoryId: categories[0]?.id ?? "",
      shortDesc: "",
      description: "",
      price: "25000",
      originalPrice: "",
      imageUrl:
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
      variantLabel: "Penyajian",
      variantOptions: "Iced, Hot",
      stockStatus: "READY",
      isUnlimitedStock: true,
      stockCount: "20",
      isPublished: true,
      isFeatured: false,
      badges: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (item: AdminMenuItem) => {
    setFormError(null);
    setForm({
      id: item.id,
      name: item.name,
      slug: item.slug,
      categoryId: item.categoryId,
      shortDesc: item.shortDesc,
      description: item.description,
      price: String(item.price),
      originalPrice: item.originalPrice ? String(item.originalPrice) : "",
      imageUrl: item.imageUrl,
      variantLabel: item.variants?.label ?? "Pilihan",
      variantOptions: item.variants?.options.join(", ") ?? "",
      stockStatus: item.stockStatus,
      isUnlimitedStock: item.isUnlimitedStock,
      stockCount: item.stockCount !== null ? String(item.stockCount) : "0",
      isPublished: item.isPublished,
      isFeatured: item.isFeatured,
      badges: item.badges.join(", "),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await compressImageFileToWebP(file);
      setForm((prev) => ({ ...prev, imageUrl: optimized.dataUrl }));
      onNotify(`Foto dikompresi ke WebP (${optimized.sizeKb} KB)`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal memproses foto.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const priceNum = Number(form.price);
    const origNum = form.originalPrice.trim()
      ? Number(form.originalPrice)
      : null;

    if (!form.name.trim() || !form.slug.trim() || !form.categoryId) {
      setFormError("Nama, slug, dan kategori wajib diisi.");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError("Harga jual harus berupa angka valid.");
      return;
    }
    if (origNum !== null && (!Number.isFinite(origNum) || origNum < priceNum)) {
      setFormError("Harga normal harus lebih besar atau sama dengan harga jual.");
      return;
    }

    const opts = form.variantOptions
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      categoryId: form.categoryId,
      name: form.name.trim(),
      slug: form.slug.trim(),
      shortDesc: form.shortDesc.trim() || form.name.trim(),
      description: form.description.trim() || form.shortDesc.trim() || form.name.trim(),
      price: Math.round(priceNum),
      originalPrice: origNum !== null ? Math.round(origNum) : null,
      imageUrl: form.imageUrl.trim(),
      stockStatus: form.stockStatus,
      isUnlimitedStock: form.isUnlimitedStock,
      stockCount: form.isUnlimitedStock ? null : Math.max(0, Number(form.stockCount) || 0),
      isPublished: form.isPublished,
      isFeatured: form.isFeatured,
      badges: form.badges
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      variants:
        opts.length > 0
          ? { label: form.variantLabel.trim() || "Pilihan", options: opts }
          : null,
    };

    setIsSaving(true);
    try {
      const url = form.id ? `/api/admin/menus/${form.id}` : "/api/admin/menus";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? "Gagal menyimpan menu.");
        return;
      }
      setModalOpen(false);
      await onRefresh();
      onNotify(form.id ? "Menu berhasil diperbarui" : "Menu baru ditambahkan");
    } catch {
      setFormError("Gagal menghubungi server.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: AdminMenuItem) => {
    if (!window.confirm(`Hapus menu "${item.name}" dari database?`)) return;
    const res = await fetch(`/api/admin/menus/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify(`Menu "${item.name}" dihapus`);
    } else {
      onNotify("Gagal menghapus menu");
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766056]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau slug menu..."
              className="min-h-[42px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] pl-9 pr-3 text-xs text-[#49352C] focus:border-[#D97843] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3 text-xs font-semibold text-[#49352C] focus:border-[#D97843] focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#D97843] px-4 text-xs font-bold text-[#FFFDF9] hover:bg-[#B85E2F]"
          >
            <Plus className="h-4 w-4" />
            Tambah Menu
          </button>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#49352C]/10 bg-[#FAF4EB] text-[11px] font-bold uppercase tracking-wider text-[#766056]">
              <tr>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Publikasi</th>
                {canEdit && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#49352C]/8">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF4EB]/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-bold text-[#49352C]">{item.name}</p>
                        <p className="text-[11px] text-[#766056]">/{item.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#766056]">
                    {catMap.get(item.categoryId) ?? "-"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-[#49352C]">
                      {formatRupiah(item.price)}
                    </span>
                    {item.originalPrice && (
                      <span className="ml-1.5 text-[11px] text-[#766056] line-through">
                        {formatRupiah(item.originalPrice)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.stockStatus === "READY"
                          ? "bg-[#A9B79A]/30 text-[#4B6142]"
                          : item.stockStatus === "HABIS"
                            ? "bg-[#DDA69A]/40 text-[#7B2D20]"
                            : "bg-[#E8B86D]/30 text-[#8A5A10]"
                      }`}
                    >
                      {item.stockStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-[#49352C]">
                      {item.isPublished ? "Tayang" : "Arsip"}
                    </span>
                    {item.isFeatured && (
                      <span className="ml-1.5 rounded-full bg-[#E8B86D]/30 px-2 py-0.5 text-[10px] font-bold text-[#8A5A10]">
                        Unggulan
                      </span>
                    )}
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded-lg border border-[#49352C]/15 px-2.5 py-1.5 font-semibold text-[#49352C] hover:bg-[#F5E9D8]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="rounded-lg border border-[#DDA69A]/60 px-2.5 py-1.5 font-semibold text-[#7B2D20] hover:bg-[#DDA69A]/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((item) => (
          <div
            key={`mob-${item.id}`}
            className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#49352C]">
                  {item.name}
                </p>
                <p className="text-xs text-[#766056]">
                  {catMap.get(item.categoryId)} · {formatRupiah(item.price)}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-[#FAF4EB] px-2 py-0.5 text-[10px] font-bold text-[#49352C]">
                    {item.stockStatus}
                  </span>
                  <span className="rounded-full bg-[#FAF4EB] px-2 py-0.5 text-[10px] font-semibold text-[#766056]">
                    {item.isPublished ? "Tayang" : "Arsip"}
                  </span>
                </div>
              </div>
            </div>
            {canEdit && (
              <div className="mt-3 flex justify-end gap-2 border-t border-[#49352C]/8 pt-2.5">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="rounded-xl bg-[#FAF4EB] px-3 py-1.5 text-xs font-bold text-[#49352C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  className="rounded-xl bg-[#DDA69A]/30 px-3 py-1.5 text-xs font-bold text-[#7B2D20]"
                >
                  Hapus
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352C]/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
              <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#49352C]">
                {form.id ? "Edit Menu" : "Tambah Menu Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF4EB] text-[#49352C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-[#49352C]">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: val,
                        slug: prev.id ? prev.slug : toSlug(val),
                      }));
                    }}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">Slug Produk</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: toSlug(e.target.value) }))
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-bold text-[#49352C]">Kategori</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, categoryId: e.target.value }))
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">
                    Harga Normal / Coret (Opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        originalPrice: e.target.value,
                      }))
                    }
                    placeholder="Kosongkan jika tidak diskon"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-[#49352C]">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  required
                  value={form.shortDesc}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shortDesc: e.target.value }))
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>

              <div>
                <label className="font-bold text-[#49352C]">
                  Deskripsi Lengkap
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] p-3"
                />
              </div>

              <div>
                <label className="font-bold text-[#49352C]">Foto Produk</label>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    required
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="URL gambar atau unggah file..."
                    className="min-h-[40px] flex-1 rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#49352C] px-3 font-bold text-[#FFFDF9]">
                    <Upload className="h-3.5 w-3.5" />
                    Upload WebP
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-[#49352C]">
                    Label Varian (cth: Penyajian)
                  </label>
                  <input
                    type="text"
                    value={form.variantLabel}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variantLabel: e.target.value,
                      }))
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#49352C]">
                    Opsi Varian (pisahkan koma)
                  </label>
                  <input
                    type="text"
                    value={form.variantOptions}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        variantOptions: e.target.value,
                      }))
                    }
                    placeholder="Iced, Hot"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-bold text-[#49352C]">Status Stok</label>
                  <select
                    value={form.stockStatus}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        stockStatus: e.target.value as StockStatus,
                      }))
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                  >
                    <option value="READY">READY</option>
                    <option value="HABIS">HABIS</option>
                    <option value="PRE-ORDER">PRE-ORDER</option>
                    <option value="NONAKTIF">NONAKTIF</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 pt-5 font-semibold text-[#49352C]">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isPublished: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#D97843]"
                  />
                  Tampilkan di Publik
                </label>

                <label className="flex items-center gap-2 pt-5 font-semibold text-[#49352C]">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isFeatured: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#D97843]"
                  />
                  Produk Unggulan
                </label>
              </div>

              {formError && (
                <p className="rounded-xl bg-[#DDA69A]/35 px-3 py-2 font-semibold text-[#7B2D20]">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-[#49352C]/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] rounded-xl border border-[#49352C]/15 px-4 font-bold text-[#766056]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-[42px] rounded-xl bg-[#D97843] px-5 font-bold text-[#FFFDF9] hover:bg-[#B85E2F]"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
