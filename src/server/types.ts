import type {
  DiscountType,
  OrderStatus,
  PromoTargetType,
  StockStatus,
  UserRole,
} from "../db/schema";

export interface CafeSettingsRecord {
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
  updatedAt: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  iconName: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItemRecord {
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
  createdAt: string;
  updatedAt: string;
}

export interface StockLogRecord {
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

export interface PromotionRecord {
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
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemRecord {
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

export interface OrderRecord {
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
  items: OrderItemRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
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

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  createdAt: string;
}

export interface FoodoraDatabaseState {
  cafeSettings: CafeSettingsRecord;
  categories: CategoryRecord[];
  menuItems: MenuItemRecord[];
  stockLogs: StockLogRecord[];
  promotions: PromotionRecord[];
  orders: OrderRecord[];
  mediaAssets: MediaAssetRecord[];
  users: AdminUserRecord[];
  sessions: AdminSessionRecord[];
}
