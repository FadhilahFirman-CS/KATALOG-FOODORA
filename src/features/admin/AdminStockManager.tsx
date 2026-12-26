import { useState } from "react";
import { AlertTriangle, History } from "lucide-react";
import type { AdminMenuItem, StockLog, StockStatus } from "./types";

interface AdminStockManagerProps {
  menus: AdminMenuItem[];
  stockLogs: StockLog[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminStockManager({
  menus,
  stockLogs,
  onRefresh,
  onNotify,
}: AdminStockManagerProps) {
  const [filterMode, setFilterMode] = useState<"ALL" | "LOW" | "OUT">("ALL");

  const updateStock = async (
    item: AdminMenuItem,
    patch: {
      stockStatus?: StockStatus;
      stockCount?: number | null;
      isUnlimitedStock?: boolean;
      reason?: string;
    }
  ) => {
    const res = await fetch(`/api/admin/menus/${item.id}/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stockStatus: patch.stockStatus ?? item.stockStatus,
        stockCount:
          patch.stockCount !== undefined ? patch.stockCount : item.stockCount,
        isUnlimitedStock:
          patch.isUnlimitedStock !== undefined
            ? patch.isUnlimitedStock
            : item.isUnlimitedStock,
        reason: patch.reason ?? "Pembaruan stok dari Admin",
      }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify(`Stok "${item.name}" diperbarui`);
    } else {
      onNotify("Gagal memperbarui stok");
    }
  };

  const displayed = menus.filter((m) => {
    if (filterMode === "OUT") return m.stockStatus === "HABIS";
    if (filterMode === "LOW") {
      return (
        !m.isUnlimitedStock &&
        m.stockCount !== null &&
        m.stockCount <= m.lowStockThreshold
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Manajemen Stok &amp; Ketersediaan
          </h2>
          <p className="text-xs text-[#766056]">
            Toggle READY/HABIS langsung sinkron ke katalog pelanggan
          </p>
        </div>
        <div className="flex gap-2">
          {(
            [
              { id: "ALL", label: "Semua Menu" },
              { id: "LOW", label: "Stok Menipis" },
              { id: "OUT", label: "Habis" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                filterMode === f.id
                  ? "bg-[#49352C] text-[#FFFDF9]"
                  : "bg-[#FAF4EB] text-[#49352C]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Cards Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((item) => {
          const isLow =
            !item.isUnlimitedStock &&
            item.stockCount !== null &&
            item.stockCount > 0 &&
            item.stockCount <= item.lowStockThreshold;

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#49352C]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#766056]">
                      {item.isUnlimitedStock
                        ? "Stok Tanpa Batas"
                        : `Sisa Stok: ${item.stockCount ?? 0}`}
                    </p>
                  </div>
                </div>
                {isLow && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8B86D]/30 px-2 py-0.5 text-[10px] font-bold text-[#8A5A10]">
                    <AlertTriangle className="h-3 w-3" />
                    Menipis
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(["READY", "HABIS", "PRE-ORDER", "NONAKTIF"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        void updateStock(item, {
                          stockStatus: st,
                          reason: `Ubah status ke ${st}`,
                        })
                      }
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition-colors ${
                        item.stockStatus === st
                          ? st === "READY"
                            ? "bg-[#4B6142] text-[#FFFDF9]"
                            : st === "HABIS"
                              ? "bg-[#B85E2F] text-[#FFFDF9]"
                              : "bg-[#49352C] text-[#FFFDF9]"
                          : "bg-[#FAF4EB] text-[#766056] hover:bg-[#F5E9D8]"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#49352C]/8 pt-3 text-xs">
                <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-[#49352C]">
                  <input
                    type="checkbox"
                    checked={item.isUnlimitedStock}
                    onChange={(e) =>
                      void updateStock(item, {
                        isUnlimitedStock: e.target.checked,
                        stockCount: e.target.checked ? null : 15,
                        reason: e.target.checked
                          ? "Aktifkan stok tanpa batas"
                          : "Aktifkan pelacakan angka stok",
                      })
                    }
                    className="h-3.5 w-3.5 accent-[#D97843]"
                  />
                  Unlimited
                </label>

                {!item.isUnlimitedStock && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void updateStock(item, {
                          stockCount: Math.max(0, (item.stockCount ?? 0) - 1),
                          stockStatus:
                            Math.max(0, (item.stockCount ?? 0) - 1) === 0
                              ? "HABIS"
                              : item.stockStatus,
                          reason: "Pengurangan stok manual",
                        })
                      }
                      className="h-7 w-7 rounded-lg bg-[#FAF4EB] font-bold text-[#49352C]"
                    >
                      -
                    </button>
                    <span className="min-w-[28px] text-center font-bold text-[#49352C]">
                      {item.stockCount ?? 0}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void updateStock(item, {
                          stockCount: (item.stockCount ?? 0) + 5,
                          stockStatus: "READY",
                          reason: "Restock +5 porsi",
                        })
                      }
                      className="h-7 rounded-lg bg-[#FAF4EB] px-2 font-bold text-[#49352C]"
                    >
                      +5
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Change History */}
      <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#D97843]" />
          <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#49352C]">
            Riwayat Perubahan Stok
          </h3>
        </div>
        <div className="mt-3 space-y-2 text-xs">
          {stockLogs.length === 0 ? (
            <p className="text-[#766056]">Belum ada riwayat perubahan stok.</p>
          ) : (
            stockLogs.slice(0, 12).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF4EB] px-3 py-2"
              >
                <div>
                  <span className="font-bold text-[#49352C]">
                    {log.menuItemName}
                  </span>{" "}
                  <span className="text-[#766056]">· {log.changeReason}</span>
                </div>
                <div className="text-[11px] text-[#766056]">
                  {log.previousStatus} &rarr;{" "}
                  <span className="font-bold text-[#49352C]">
                    {log.newStatus}
                  </span>{" "}
                  · oleh {log.changedBy}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
