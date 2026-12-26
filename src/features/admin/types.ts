export type UserRole = "OWNER" | "ADMIN" | "STAFF";
export type StockStatus = "READY" | "HABIS" | "PRE-ORDER" | "NONAKTIF";
export type DiscountType = "PERCENTAGE" | "FIXED" | "SPECIAL_PRICE";
export type PromoTargetType = "ALL" | "CATEGORY" | "PRODUCT";
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY FOR PICKUP"
  | "COMPLETED"
  | "CANCELLED";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  iconName: string;
  imageUrl: string;
}

export interface AdminMenuItem {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  price: number;
  originalPrice: number | null;
  imageUrl: string;
  galleryUrls: string[];
  stockStatus: StockStatus;
  stockCount: number | null;
  isUnlimitedStock: boolean;
  lowStockThreshold: number;
  isAvailable: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  badges: string[];
  variants: { label: string; options: string[] } | null;
}

export interface StockLog {
  id: string;
  menuItemId: string;
  menuItemName: string;
  previousStock: number | null;
  newStock: number | null;
  previousStatus: string;
  newStatus: string;
  changeReason: string;
  changedBy: string;
  createdAt: string;
}

export interface AdminPromotion {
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
  imageUrl: string;
  isActive: boolean;
}

export interface AdminOrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  menuItemName: string;
  variant: string | null;
  quantity: number;
  unitPrice: number;
  originalUnitPrice: number;
  lineTotal: number;
  notes: string | null;
}

export interface AdminOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  orderType: string;
  tableOrAddress: string;
  notes: string;
  promoCode: string | null;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: OrderStatus;
  stockDeducted: boolean;
  items: AdminOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  categoryTag: string;
  menuItemId: string | null;
  isPrimary: boolean;
  fileSizeKb: number;
  mimeType: string;
  createdAt: string;
}

export interface CafeSettings {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  brandTagline: string;
  description: string;
  storyTitle: string;
  storyBody: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  openingHours: string;
  openHour: number;
  closeHour: number;
  isCafeOpen: boolean;
  serviceInfo: string;
  mapsUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  wifiName: string;
  wifiPassword: string;
}

export interface OverviewResponse {
  metrics: {
    totalSales: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    activeProducts: number;
    outOfStockProducts: number;
    lowStockCount: number;
  };
  lowStockItems: AdminMenuItem[];
  topSellingItems: {
    menuItemId: string;
    name: string;
    quantity: number;
    revenue: number;
  }[];
  charts: {
    daily: { label: string; total: number; orders: number }[];
    weekly: { label: string; total: number; orders: number }[];
    monthly: { label: string; total: number; orders: number }[];
  };
  recentOrders: AdminOrder[];
  activePromotions: AdminPromotion[];
}
