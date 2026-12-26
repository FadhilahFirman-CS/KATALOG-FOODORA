import { useState } from "react";
import { Plus, Trash2, UserCheck, X } from "lucide-react";
import type { AdminUser, UserRole } from "./types";

interface AdminUsersManagerProps {
  users: AdminUser[];
  currentUserId: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminUsersManager({
  users,
  currentUserId,
  onRefresh,
  onNotify,
}: AdminUsersManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("STAFF");
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, isActive: true }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Gagal menambah akun.");
      return;
    }
    setModalOpen(false);
    setName("");
    setEmail("");
    setPassword("");
    await onRefresh();
    onNotify("Akun admin baru dibuat");
  };

  const handleRoleChange = async (id: string, nextRole: UserRole) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Hak akses role diperbarui");
    }
  };

  const handleDelete = async (u: AdminUser) => {
    if (!window.confirm(`Hapus akun "${u.name}"?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Gagal menghapus akun");
      return;
    }
    await onRefresh();
    onNotify("Akun dihapus");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Manajemen Akun &amp; Hak Akses (RBAC)
          </h2>
          <p className="text-xs text-[#766056]">
            Password dienkripsi menggunakan salted scrypt hash di backend
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#D97843] px-4 text-xs font-bold text-[#FFFDF9]"
        >
          <Plus className="h-4 w-4" />
          Tambah Akun
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#49352C] text-[#FFFDF9]">
                  <UserCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#49352C]">{u.name}</p>
                  <p className="text-xs text-[#766056]">{u.email}</p>
                </div>
              </div>
              {u.id !== currentUserId && (
                <button
                  type="button"
                  onClick={() => void handleDelete(u)}
                  className="rounded-lg border border-[#DDA69A]/60 p-1.5 text-[#7B2D20]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#49352C]/8 pt-3 text-xs">
              <span className="font-semibold text-[#766056]">Role Akses:</span>
              <select
                value={u.role}
                disabled={u.id === currentUserId}
                onChange={(e) =>
                  void handleRoleChange(u.id, e.target.value as UserRole)
                }
                className="rounded-lg border border-[#49352C]/15 bg-[#FAF4EB] px-2.5 py-1 font-bold text-[#49352C]"
              >
                <option value="OWNER">OWNER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="STAFF">STAFF</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352C]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                Tambah Akun Pengelola
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF4EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#49352C]">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>
              <div>
                <label className="font-bold text-[#49352C]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>
              <div>
                <label className="font-bold text-[#49352C]">
                  Kata Sandi (Min 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                />
              </div>
              <div>
                <label className="font-bold text-[#49352C]">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3"
                >
                  <option value="OWNER">OWNER (Akses Penuh)</option>
                  <option value="ADMIN">ADMIN (Menu, Stok, Promo, Order)</option>
                  <option value="STAFF">STAFF (Pesanan &amp; Stok)</option>
                </select>
              </div>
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
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
