import { useState } from "react";
import { Eye, Printer, Search, X } from "lucide-react";
import { formatRupiah } from "../../utils/format";
import type { AdminOrder, OrderStatus } from "./types";

interface AdminOrderManagerProps {
  orders: AdminOrder[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY FOR PICKUP",
  "COMPLETED",
  "CANCELLED",
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  PENDING: "bg-[#E8B86D]/30 text-[#8A5A10]",
  CONFIRMED: "bg-[#D97843]/15 text-[#D97843]",
  PREPARING: "bg-[#49352C]/12 text-[#49352C]",
  "READY FOR PICKUP": "bg-[#A9B79A]/35 text-[#4B6142]",
  COMPLETED: "bg-[#4B6142] text-[#FFFDF9]",
  CANCELLED: "bg-[#DDA69A]/40 text-[#7B2D20]",
};

export function AdminOrderManager({
  orders,
  onRefresh,
  onNotify,
}: AdminOrderManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
    if (dateFilter && !o.createdAt.startsWith(dateFilter)) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: AdminOrder };
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(data.order);
      }
      await onRefresh();
      onNotify(`Status pesanan diubah menjadi ${status}`);
    } else {
      onNotify("Gagal memperbarui status pesanan");
    }
  };

  const handlePrintReceipt = (order: AdminOrder) => {
    const win = window.open("", "_blank", "width=420,height=640");
    if (!win) return;
    const rows = order.items
      .map(
        (i) =>
          `<tr><td>${i.quantity}x ${i.menuItemName}${i.variant ? ` (${i.variant})` : ""}</td><td style="text-align:right">${formatRupiah(i.lineTotal)}</td></tr>`
      )
      .join("");
    win.document.write(`
      <html><head><title>Struk ${order.orderCode}</title>
      <style>body{font-family:sans-serif;padding:20px;color:#49352C}table{width:100%;border-collapse:collapse;margin:12px 0}td{padding:4px 0;font-size:13px}hr{border:none;border-top:1px dashed #ccc}</style>
      </head><body>
      <h2 style="margin:0">FOODORA</h2>
      <p style="margin:4px 0 12px;font-size:12px">Bukti Pesanan #${order.orderCode}</p>
      <hr/>
      <p style="font-size:12px">Pelanggan: <b>${order.customerName}</b> (${order.orderType}${order.tableOrAddress ? ` · ${order.tableOrAddress}` : ""})<br/>
      Waktu: ${new Date(order.createdAt).toLocaleString("id-ID")}<br/>
      Status: <b>${order.status}</b></p>
      <hr/>
      <table>${rows}</table>
      <hr/>
      <p style="font-size:13px">Subtotal: ${formatRupiah(order.subtotal)}<br/>
      ${order.discountAmount > 0 ? `Diskon: -${formatRupiah(order.discountAmount)}<br/>` : ""}
      <b>Total: ${formatRupiah(order.totalAmount)}</b></p>
      <script>window.print();</script>
      </body></html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766056]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor pesanan, nama, atau telepon..."
            className="min-h-[40px] w-full rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[40px] rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3 text-xs font-semibold text-[#49352C]"
        >
          <option value="ALL">Semua Status</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="min-h-[40px] rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3 text-xs font-semibold text-[#49352C]"
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#49352C]/10 bg-[#FAF4EB] text-[11px] font-bold uppercase tracking-wider text-[#766056]">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#49352C]/8">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF4EB]/40">
                  <td className="px-4 py-3 font-bold text-[#49352C]">
                    {ord.orderCode}
                    <p className="text-[10px] font-normal text-[#766056]">
                      {new Date(ord.createdAt).toLocaleString("id-ID")}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#49352C]">{ord.customerName}</p>
                    <p className="text-[11px] text-[#766056]">
                      {ord.orderType} {ord.tableOrAddress ? `· ${ord.tableOrAddress}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[#766056]">
                    {ord.items.reduce((s, i) => s + i.quantity, 0)} item
                  </td>
                  <td className="px-4 py-3 font-bold text-[#49352C]">
                    {formatRupiah(ord.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          ord.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_BADGE[ord.status]}`}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#FFFDF9] text-[#49352C]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="rounded-lg border border-[#49352C]/15 px-2.5 py-1.5 font-semibold text-[#49352C] hover:bg-[#FAF4EB]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintReceipt(ord)}
                        className="rounded-lg border border-[#49352C]/15 px-2.5 py-1.5 font-semibold text-[#49352C] hover:bg-[#FAF4EB]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((ord) => (
          <div
            key={`mob-ord-${ord.id}`}
            className="rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9] p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#49352C]">
                  {ord.orderCode} · {ord.customerName}
                </p>
                <p className="text-xs text-[#766056]">
                  {ord.orderType} · {formatRupiah(ord.totalAmount)}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[ord.status]}`}
              >
                {ord.status}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#49352C]/8 pt-2.5">
              <button
                type="button"
                onClick={() => setSelectedOrder(ord)}
                className="rounded-lg bg-[#FAF4EB] px-3 py-1.5 text-xs font-bold text-[#49352C]"
              >
                Detail
              </button>
              <button
                type="button"
                onClick={() => handlePrintReceipt(ord)}
                className="rounded-lg bg-[#49352C] px-3 py-1.5 text-xs font-bold text-[#FFFDF9]"
              >
                Cetak Struk
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352C]/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
              <div>
                <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
                  Detail Pesanan {selectedOrder.orderCode}
                </h3>
                <p className="text-xs text-[#766056]">
                  {new Date(selectedOrder.createdAt).toLocaleString("id-ID")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF4EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-[#FAF4EB] p-3">
                <p className="font-bold text-[#49352C]">
                  {selectedOrder.customerName}
                </p>
                <p className="text-[#766056]">
                  Telp: {selectedOrder.customerPhone || "-"} ·{" "}
                  {selectedOrder.orderType}{" "}
                  {selectedOrder.tableOrAddress
                    ? `(${selectedOrder.tableOrAddress})`
                    : ""}
                </p>
                {selectedOrder.notes && (
                  <p className="mt-1 italic text-[#D97843]">
                    Catatan: {selectedOrder.notes}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b border-[#49352C]/8 pb-2"
                  >
                    <div>
                      <p className="font-bold text-[#49352C]">
                        {item.quantity}x {item.menuItemName}
                      </p>
                      {item.variant && (
                        <p className="text-[11px] text-[#766056]">
                          Varian: {item.variant}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-[#49352C]">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 rounded-xl bg-[#FAF4EB] p-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRupiah(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#4B6142]">
                    <span>Diskon ({selectedOrder.promoCode})</span>
                    <span>-{formatRupiah(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#49352C]/10 pt-1 text-sm font-extrabold text-[#49352C]">
                  <span>Total</span>
                  <span>{formatRupiah(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {ORDER_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void handleStatusChange(selectedOrder.id, st)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                      selectedOrder.status === st
                        ? "bg-[#D97843] text-[#FFFDF9]"
                        : "bg-[#FAF4EB] text-[#49352C]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
