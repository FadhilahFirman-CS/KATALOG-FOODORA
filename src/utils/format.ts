export function formatRupiah(amount: number): string {
  return "Rp " + Math.round(amount).toLocaleString("id-ID");
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  orderCode: string;
  restaurantName: string;
  customerName?: string;
  orderType: "Dine-In" | "Takeaway";
  tableOrAddress?: string;
  items: Array<{
    name: string;
    variant?: string;
    quantity: number;
    unitPrice: number;
    notes?: string;
  }>;
  subtotal: number;
  generalNotes?: string;
}): string {
  const lines: string[] = [
    `Halo *${params.restaurantName}*, saya ingin membuat pesanan via *FOODORA*:`,
    "",
    `*Kode Pesanan:* ${params.orderCode}`,
    `*Tipe:* ${params.orderType}`,
  ];

  if (params.customerName?.trim()) {
    lines.push(`*Nama:* ${params.customerName.trim()}`);
  }
  if (params.tableOrAddress?.trim()) {
    lines.push(
      params.orderType === "Dine-In"
        ? `*Nomor Meja:* ${params.tableOrAddress.trim()}`
        : `*Catatan Pengambilan:* ${params.tableOrAddress.trim()}`
    );
  }

  lines.push("", "*Detail Pesanan:*");
  params.items.forEach((item, idx) => {
    const variantStr = item.variant ? ` (${item.variant})` : "";
    const lineTotal = formatRupiah(item.unitPrice * item.quantity);
    lines.push(`${idx + 1}. ${item.name}${variantStr} x${item.quantity} — ${lineTotal}`);
    if (item.notes?.trim()) {
      lines.push(`   _Catatan: ${item.notes.trim()}_`);
    }
  });

  lines.push("", `*Subtotal:* ${formatRupiah(params.subtotal)}`);

  if (params.generalNotes?.trim()) {
    lines.push(`*Catatan Tambahan:* ${params.generalNotes.trim()}`);
  }

  lines.push("", "Mohon konfirmasi pesanan saya. Terima kasih!");

  return `https://wa.me/${params.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function generateOrderCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FDR-${suffix}`;
}
