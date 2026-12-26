import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coffee,
  PackageX,
  ShoppingBag,
  Tag,
  TrendingUp,
} from "lucide-react";
import { formatRupiah } from "../../utils/format";
import type { OverviewResponse } from "./types";

interface AdminOverviewProps {
  data: OverviewResponse | null;
  mode?: "overview" | "reports";
  onNavigateTab: (tab: string) => void;
}

export function AdminOverview({
  data,
  mode = "overview",
  onNavigateTab,
}: AdminOverviewProps) {
  const [chartPeriod, setChartPeriod] = useState<"daily" | "weekly" | "monthly">(
    "daily"
  );

  if (!data) {
    return (
      <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-8 text-center text-sm text-[#766056]">
        Memuat ringkasan data operasional...
      </div>
    );
  }

  const { metrics, charts, topSellingItems, lowStockItems, recentOrders, activePromotions } =
    data;

  const activeChart = charts[chartPeriod];
  const maxChartValue = Math.max(1, ...activeChart.map((p) => p.total));

  const kpiCards = [
    {
      label: "Total Penjualan",
      value: formatRupiah(metrics.totalSales),
      icon: TrendingUp,
      tone: "bg-[#D97843]/12 text-[#D97843]",
    },
    {
      label: "Jumlah Pesanan",
      value: String(metrics.totalOrders),
      icon: ShoppingBag,
      tone: "bg-[#49352C]/10 text-[#49352C]",
    },
    {
      label: "Pesanan Menunggu",
      value: String(metrics.pendingOrders),
      icon: Clock,
      tone: "bg-[#E8B86D]/25 text-[#8A5A10]",
    },
    {
      label: "Pesanan Selesai",
      value: String(metrics.completedOrders),
      icon: CheckCircle2,
      tone: "bg-[#A9B79A]/30 text-[#4B6142]",
    },
    {
      label: "Produk Aktif",
      value: String(metrics.activeProducts),
      icon: Coffee,
      tone: "bg-[#49352C]/10 text-[#49352C]",
    },
    {
      label: "Produk Habis",
      value: String(metrics.outOfStockProducts),
      icon: PackageX,
      tone: "bg-[#DDA69A]/35 text-[#7B2D20]",
    },
    {
      label: "Stok Menipis",
      value: String(metrics.lowStockCount),
      icon: AlertTriangle,
      tone: "bg-[#E8B86D]/25 text-[#8A5A10]",
    },
    {
      label: "Promo Aktif",
      value: String(activePromotions.length),
      icon: Tag,
      tone: "bg-[#A9B79A]/30 text-[#4B6142]",
    },
  ];

  const [primarySales, primaryOrders, ...operationalCards] = kpiCards;
  const PrimarySalesIcon = primarySales.icon;
  const PrimaryOrdersIcon = primaryOrders.icon;

  return (
    <div className="space-y-6">
      {/* Two-Tier Editorial KPI Hierarchy */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Tier 1: Featured Revenue & Order Volume */}
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
          <div className="flex flex-col justify-between rounded-[22px] bg-[#49352C] p-5 text-[#FFFDF9] shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#F5E9D8]/80">
                {primarySales.label}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFDF9]/12 text-[#E8B86D]">
                <PrimarySalesIcon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-4 font-['Plus_Jakarta_Sans'] text-2xl font-extrabold tracking-tight text-[#FFFDF9] sm:text-[26px]">
              {primarySales.value}
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-[22px] border border-[#49352C]/12 bg-[#FFFDF9] p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#766056]">
                {primaryOrders.label}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5E9D8] text-[#D97843]">
                <PrimaryOrdersIcon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-4 font-['Plus_Jakarta_Sans'] text-2xl font-extrabold tracking-tight text-[#49352C] sm:text-[26px]">
              {primaryOrders.value}
            </p>
          </div>
        </div>

        {/* Tier 2: Compact Operational Status Tiles */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:col-span-7">
          {operationalCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex flex-col justify-between rounded-[16px] border border-[#49352C]/10 bg-[#FFFDF9] px-3.5 py-3"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[11px] font-semibold text-[#766056]">
                    {card.label}
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${card.tone}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-2 font-['Plus_Jakarta_Sans'] text-lg font-extrabold text-[#49352C] sm:text-xl">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sales Chart + Top Selling */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                {mode === "reports"
                  ? "Laporan Grafik Penjualan"
                  : "Grafik Penjualan"}
              </h2>
              <p className="text-xs text-[#766056]">
                Dihitung langsung dari transaksi pesanan database
              </p>
            </div>

            <div className="flex rounded-xl border border-[#49352C]/12 bg-[#FAF4EB] p-1">
              {(
                [
                  { id: "daily", label: "Harian" },
                  { id: "weekly", label: "Mingguan" },
                  { id: "monthly", label: "Bulanan" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartPeriod(tab.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    chartPeriod === tab.id
                      ? "bg-[#49352C] text-[#FFFDF9]"
                      : "text-[#766056] hover:text-[#49352C]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end gap-2 sm:gap-3">
            {activeChart.map((bar) => {
              const pct = Math.max(6, Math.round((bar.total / maxChartValue) * 100));
              return (
                <div
                  key={bar.label}
                  className="flex flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-bold text-[#49352C]">
                    {bar.total > 0 ? `${Math.round(bar.total / 1000)}k` : "0"}
                  </span>
                  <div className="flex h-36 w-full items-end rounded-xl bg-[#FAF4EB] p-1">
                    <div
                      title={`${bar.label}: ${formatRupiah(bar.total)} (${bar.orders} pesanan)`}
                      style={{ height: `${bar.total === 0 ? 4 : pct}%` }}
                      className="w-full rounded-lg bg-[#D97843] transition-all duration-300"
                    />
                  </div>
                  <span className="truncate text-[10px] font-semibold text-[#766056]">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5 shadow-xs lg:col-span-5">
          <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Menu Terlaris
          </h2>
          <p className="text-xs text-[#766056]">
            Berdasarkan jumlah porsi terjual
          </p>

          <div className="mt-4 space-y-3">
            {topSellingItems.length === 0 ? (
              <p className="text-xs text-[#766056]">Belum ada data penjualan.</p>
            ) : (
              topSellingItems.map((item, idx) => (
                <div
                  key={item.menuItemId}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF4EB] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#49352C] text-[11px] font-bold text-[#FFFDF9]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#49352C]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#766056]">
                        {item.quantity} terjual
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#D97843]">
                    {formatRupiah(item.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders, Low Stock, Active Promos */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
              Pesanan Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-xs font-bold text-[#D97843] hover:underline"
            >
              Kelola Pesanan &rarr;
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {recentOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#49352C]/8 bg-[#FAF4EB]/60 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-bold text-[#49352C]">
                    {ord.orderCode}
                  </span>{" "}
                  <span className="text-[#766056]">· {ord.customerName}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-[#49352C]">
                    {formatRupiah(ord.totalAmount)}
                  </span>
                  <span className="rounded-full bg-[#49352C]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#49352C]">
                    {ord.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {/* Low Stock Warnings */}
          <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                Peringatan Stok Menipis
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("stock")}
                className="text-xs font-bold text-[#D97843] hover:underline"
              >
                Atur Stok &rarr;
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {lowStockItems.length === 0 ? (
                <p className="text-xs text-[#4B6142]">
                  Semua stok terbatas dalam kondisi aman.
                </p>
              ) : (
                lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-[#E8B86D]/20 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#49352C]">
                      {item.name}
                    </span>
                    <span className="font-bold text-[#8A5A10]">
                      Sisa {item.stockCount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Promos */}
          <div className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                Ringkasan Promosi Aktif
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("promos")}
                className="text-xs font-bold text-[#D97843] hover:underline"
              >
                Kelola &rarr;
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {activePromotions.length === 0 ? (
                <p className="text-xs text-[#766056]">
                  Tidak ada promosi aktif saat ini.
                </p>
              ) : (
                activePromotions.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl bg-[#A9B79A]/20 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#49352C]">{p.name}</span>
                    <span className="font-bold text-[#4B6142]">
                      {p.code ?? p.discountType}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
