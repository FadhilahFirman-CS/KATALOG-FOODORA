import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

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

export const cafeSettings = pgTable("cafe_settings", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  logoUrl: text("logo_url").notNull().default(""),
  brandTagline: text("brand_tagline").notNull(),
  description: text("description").notNull(),
  storyTitle: text("story_title").notNull(),
  storyBody: text("story_body").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  openingHours: text("opening_hours").notNull(),
  openHour: integer("open_hour").notNull().default(8),
  closeHour: integer("close_hour").notNull().default(22),
  isCafeOpen: boolean("is_cafe_open").notNull().default(true),
  serviceInfo: text("service_info").notNull().default("Dine-In · Takeaway · Free Wi-Fi"),
  mapsUrl: text("maps_url").notNull(),
  instagramUrl: text("instagram_url").notNull(),
  instagramHandle: text("instagram_handle").notNull(),
  tiktokUrl: text("tiktok_url").notNull(),
  tiktokHandle: text("tiktok_handle").notNull(),
  wifiName: text("wifi_name").notNull(),
  wifiPassword: text("wifi_password").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  iconName: text("icon_name").notNull().default("Coffee"),
  imageUrl: text("image_url").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const menuItems = pgTable("menu_items", {
  id: text("id").primaryKey(),
  categoryId: text("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "restrict" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  shortDesc: text("short_desc").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  originalPrice: integer("original_price"),
  imageUrl: text("image_url").notNull(),
  galleryUrls: jsonb("gallery_urls").$type<string[]>().notNull().default([]),
  stockStatus: text("stock_status").$type<StockStatus>().notNull().default("READY"),
  stockCount: integer("stock_count"),
  isUnlimitedStock: boolean("is_unlimited_stock").notNull().default(true),
  lowStockThreshold: integer("low_stock_threshold").notNull().default(5),
  isAvailable: boolean("is_available").notNull().default(true),
  isPublished: boolean("is_published").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  badges: jsonb("badges").$type<string[]>().notNull().default([]),
  variants: jsonb("variants").$type<{ label: string; options: string[] } | null>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const stockLogs = pgTable("stock_logs", {
  id: text("id").primaryKey(),
  menuItemId: text("menu_item_id")
    .notNull()
    .references(() => menuItems.id, { onDelete: "cascade" }),
  menuItemName: text("menu_item_name").notNull(),
  previousStock: integer("previous_stock"),
  newStock: integer("new_stock"),
  previousStatus: text("previous_status").notNull(),
  newStatus: text("new_status").notNull(),
  changeReason: text("change_reason").notNull(),
  changedBy: text("changed_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const promotions = pgTable("promotions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code"),
  badge: text("badge").notNull().default("PROMO"),
  subtitle: text("subtitle").notNull().default(""),
  discountType: text("discount_type").$type<DiscountType>().notNull().default("PERCENTAGE"),
  discountValue: integer("discount_value").notNull(),
  targetType: text("target_type").$type<PromoTargetType>().notNull().default("ALL"),
  targetId: text("target_id"),
  minTransaction: integer("min_transaction").notNull().default(0),
  usageLimit: integer("usage_limit"),
  usageCount: integer("usage_count").notNull().default(0),
  startsAt: text("starts_at").notNull(),
  endsAt: text("ends_at").notNull(),
  imageUrl: text("image_url").notNull().default(""),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  orderCode: text("order_code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull().default(""),
  orderType: text("order_type").notNull().default("Dine-In"),
  tableOrAddress: text("table_or_address").notNull().default(""),
  notes: text("notes").notNull().default(""),
  promoCode: text("promo_code"),
  subtotal: integer("subtotal").notNull(),
  discountAmount: integer("discount_amount").notNull().default(0),
  totalAmount: integer("total_amount").notNull(),
  status: text("status").$type<OrderStatus>().notNull().default("PENDING"),
  stockDeducted: boolean("stock_deducted").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  menuItemId: text("menu_item_id")
    .notNull()
    .references(() => menuItems.id, { onDelete: "restrict" }),
  menuItemName: text("menu_item_name").notNull(),
  variant: text("variant"),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
  originalUnitPrice: integer("original_unit_price").notNull(),
  lineTotal: integer("line_total").notNull(),
  notes: text("notes"),
});

export const mediaAssets = pgTable("media_assets", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  categoryTag: text("category_tag").notNull().default("general"),
  menuItemId: text("menu_item_id"),
  isPrimary: boolean("is_primary").notNull().default(false),
  fileSizeKb: integer("file_size_kb").notNull().default(0),
  mimeType: text("mime_type").notNull().default("image/webp"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<UserRole>().notNull().default("STAFF"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
