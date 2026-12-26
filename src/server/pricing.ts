import type { DiscountType, PromoTargetType } from "../db/schema";

export interface PricedMenuItemLike {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  originalPrice: number | null;
}

export interface PromoLike {
  id: string;
  name: string;
  code: string | null;
  badge: string;
  subtitle: string;
  discountType: DiscountType;
  discountValue: number;
  targetType: PromoTargetType;
  targetId: string | null;
  minTransaction: number;
  usageLimit: number | null;
  usageCount: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export function isPromoCurrentlyValid(promo: PromoLike, now = new Date()): boolean {
  if (!promo.isActive) return false;
  if (promo.usageLimit !== null && promo.usageCount >= promo.usageLimit) {
    return false;
  }
  const start = new Date(promo.startsAt);
  const end = new Date(promo.endsAt);
  if (!Number.isNaN(start.getTime()) && now < start) return false;
  if (!Number.isNaN(end.getTime()) && now > end) return false;
  return true;
}

function applyDiscount(
  basePrice: number,
  discountType: DiscountType,
  discountValue: number
): number {
  if (discountType === "PERCENTAGE") {
    const pct = Math.max(0, Math.min(100, discountValue));
    return Math.max(0, Math.round(basePrice * (1 - pct / 100)));
  }
  if (discountType === "FIXED") {
    return Math.max(0, basePrice - Math.max(0, discountValue));
  }
  // SPECIAL_PRICE
  return Math.max(0, Math.min(basePrice, discountValue));
}

/**
 * Computes the effective catalog display price for a menu item
 * considering both item-level discount (originalPrice) and active automatic
 * (non-code) promotions targeting the product, category, or all items.
 */
export function computeEffectiveItemPricing(
  item: PricedMenuItemLike,
  activePromos: PromoLike[],
  now = new Date()
): {
  effectivePrice: number;
  displayOriginalPrice: number | null;
  appliedPromoName: string | null;
} {
  const baseNormalPrice =
    item.originalPrice && item.originalPrice > item.price
      ? item.originalPrice
      : item.price;

  let bestPrice = item.price;
  let appliedPromoName: string | null = null;

  for (const promo of activePromos) {
    // Promos with a code are only applied at checkout when code is entered
    if (promo.code && promo.code.trim() !== "") continue;
    if (!isPromoCurrentlyValid(promo, now)) continue;

    const matchesTarget =
      promo.targetType === "ALL" ||
      (promo.targetType === "CATEGORY" && promo.targetId === item.categoryId) ||
      (promo.targetType === "PRODUCT" && promo.targetId === item.id);

    if (!matchesTarget) continue;

    const candidate = applyDiscount(
      item.price,
      promo.discountType,
      promo.discountValue
    );
    if (candidate < bestPrice) {
      bestPrice = candidate;
      appliedPromoName = promo.name;
    }
  }

  const displayOriginalPrice =
    bestPrice < baseNormalPrice ? baseNormalPrice : null;

  return {
    effectivePrice: bestPrice,
    displayOriginalPrice,
    appliedPromoName,
  };
}

export function computePromoCodeDiscount(
  subtotal: number,
  promo: PromoLike | undefined,
  now = new Date()
): { discountAmount: number; error?: string } {
  if (!promo) {
    return { discountAmount: 0, error: "Kode promo tidak ditemukan." };
  }
  if (!isPromoCurrentlyValid(promo, now)) {
    return { discountAmount: 0, error: "Promo sudah berakhir atau mencapai batas penggunaan." };
  }
  if (subtotal < promo.minTransaction) {
    return {
      discountAmount: 0,
      error: `Minimum transaksi untuk promo ini adalah Rp ${promo.minTransaction.toLocaleString("id-ID")}.`,
    };
  }

  if (promo.discountType === "PERCENTAGE") {
    const pct = Math.max(0, Math.min(100, promo.discountValue));
    return { discountAmount: Math.round((subtotal * pct) / 100) };
  }
  if (promo.discountType === "FIXED") {
    return { discountAmount: Math.min(subtotal, Math.max(0, promo.discountValue)) };
  }
  // SPECIAL_PRICE on order total
  return {
    discountAmount: Math.max(0, subtotal - Math.min(subtotal, promo.discountValue)),
  };
}
