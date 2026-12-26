export interface RestaurantInfo {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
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
  isCafeOpen?: boolean;
  serviceInfo?: string;
  mapsUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  wifiName: string;
  wifiPassword: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  iconName: string;
  imageUrl: string;
}

export interface MenuVariantGroup {
  label: string;
  options: string[];
}

export interface MenuItem {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  appliedPromoName?: string | null;
  imageUrl: string;
  galleryUrls?: string[];
  stockStatus?: "READY" | "HABIS" | "PRE-ORDER" | "NONAKTIF";
  stockCount?: number | null;
  isUnlimitedStock?: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  badges: string[];
  variants?: MenuVariantGroup;
}

export interface Promotion {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  tag: string;
  imageUrl: string;
  isActive: boolean;
}

export interface CartItem {
  key: string;
  menuItem: MenuItem;
  quantity: number;
  selectedVariant?: string;
  notes?: string;
}

export type SortOption =
  | "recommended"
  | "price-asc"
  | "price-desc"
  | "popular";
