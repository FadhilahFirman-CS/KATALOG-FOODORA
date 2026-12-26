import { useState } from "react";
import { ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";
import type { AdminUser } from "./types";

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToSite: () => void;
}

export function AdminLogin({ onLoginSuccess, onBackToSite }: AdminLoginProps) {
  const [email, setEmail] = useState("owner@foodora.id");
  const [password, setPassword] = useState("Owner123!");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Login gagal. Periksa email & password.");
        return;
      }
      onLoginSuccess(data.user);
    } catch {
      setError("Tidak dapat terhubung ke server API FOODORA.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5E9D8] px-4 py-10">
      <div className="w-full max-w-md rounded-[28px] border border-[#49352C]/12 bg-[#FFFDF9] p-7 shadow-[0_24px_60px_-24px_rgba(73,53,44,0.22)] sm:p-8">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#766056] hover:text-[#D97843]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Website Publik
        </button>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#49352C] text-[#FFFDF9]">
            <ShieldCheck className="h-5 w-5 text-[#E8B86D]" />
          </div>
          <div>
            <h1 className="font-['Plus_Jakarta_Sans'] text-xl font-extrabold text-[#49352C]">
              FOODORA Admin
            </h1>
            <p className="text-xs text-[#766056]">
              Restaurant &amp; Cafe Management System
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-[#49352C]"
            >
              Email Akun
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766056]" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] pl-10 pr-3.5 text-sm text-[#49352C] focus:border-[#D97843] focus:bg-[#FFFDF9] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-[#49352C]"
            >
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766056]" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] pl-10 pr-3.5 text-sm text-[#49352C] focus:border-[#D97843] focus:bg-[#FFFDF9] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#DDA69A]/35 px-3.5 py-2.5 text-xs font-semibold text-[#7B2D20]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[46px] w-full rounded-2xl bg-[#D97843] px-4 py-2.5 text-sm font-bold text-[#FFFDF9] shadow-sm transition-colors hover:bg-[#B85E2F] disabled:opacity-60"
          >
            {isSubmitting ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-[#49352C]/10 bg-[#FAF4EB] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#766056]">
            Akun Demo (RBAC)
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: "Owner", e: "owner@foodora.id", p: "Owner123!" },
              { label: "Admin", e: "admin@foodora.id", p: "Admin123!" },
              { label: "Staff", e: "staff@foodora.id", p: "Staff123!" },
            ].map((acc) => (
              <button
                key={acc.label}
                type="button"
                onClick={() => {
                  setEmail(acc.e);
                  setPassword(acc.p);
                }}
                className="rounded-lg border border-[#49352C]/15 bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-semibold text-[#49352C] hover:border-[#D97843]"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
