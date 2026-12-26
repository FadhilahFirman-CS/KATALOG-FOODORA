import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "../db/schema";
import {
  CATEGORIES,
  MENU_ITEMS,
  PROMOTIONS,
  RESTAURANT_INFO,
} from "../data/mockRestaurant";
import { hashPassword } from "./auth";
import type { FoodoraDatabaseState } from "./types";

const DATA_DIR = path.resolve(process.cwd(), ".data");
const LOCAL_DB_FILE = path.join(DATA_DIR, "foodora-db.json");

function createInitialSeed(): FoodoraDatabaseState {
  const now = new Date().toISOString();
  const oneYearLater = new Date(
    Date.now() + 1000 * 60 * 60 * 24 * 365
  ).toISOString();

  const seededCategories = CATEGORIES.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    sortOrder: cat.sortOrder,
    isActive: cat.isActive,
    iconName: cat.iconName,
    imageUrl: cat.imageUrl,
    createdAt: now,
    updatedAt: now,
  }));

  const seededMenus = MENU_ITEMS.map((item, idx) => ({
    id: item.id,
    categoryId: item.categoryId,
    name: item.name,
    slug: item.slug,
    shortDesc: item.shortDesc,
    description: item.description,
    price: item.price,
    originalPrice: item.originalPrice ?? null,
    imageUrl: item.imageUrl,
    galleryUrls: [item.imageUrl],
    stockStatus: item.isAvailable ? ("READY" as const) : ("HABIS" as const),
    stockCount: idx % 3 === 0 ? 12 : null,
    isUnlimitedStock: idx % 3 !== 0,
    lowStockThreshold: 5,
    isAvailable: item.isAvailable,
    isPublished: true,
    isFeatured: item.isFeatured,
    badges: item.badges,
    variants: item.variants ?? null,
    createdAt: now,
    updatedAt: now,
  }));

  const seededPromos = PROMOTIONS.map((promo) => ({
    id: promo.id,
    name: promo.title,
    code: promo.id === "promo-1" ? "MORNING12" : null,
    badge: promo.badge,
    subtitle: promo.subtitle,
    discountType: "FIXED" as const,
    discountValue: 12000,
    targetType: "ALL" as const,
    targetId: null,
    minTransaction: 45000,
    usageLimit: 200,
    usageCount: 14,
    startsAt: now,
    endsAt: oneYearLater,
    imageUrl: promo.imageUrl,
    isActive: promo.isActive,
    createdAt: now,
    updatedAt: now,
  }));

  const seededMedia = MENU_ITEMS.slice(0, 8).map((item, i) => ({
    id: `media-${i + 1}`,
    title: item.name,
    url: item.imageUrl,
    categoryTag: item.categoryId,
    menuItemId: item.id,
    isPrimary: true,
    fileSizeKb: 145 + i * 12,
    mimeType: "image/jpeg",
    createdAt: now,
  }));

  const daysAgo = (d: number) =>
    new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();

  const firstItem = seededMenus[0];
  const secondItem = seededMenus[1] ?? seededMenus[0];
  const thirdItem = seededMenus[4] ?? seededMenus[0];

  const seededOrders = [
    {
      id: "ord-seed-1",
      orderCode: "FD-2601",
      customerName: "Raka Pratama",
      customerPhone: "081298765432",
      orderType: "Dine-In",
      tableOrAddress: "Meja 04",
      notes: "Less ice",
      promoCode: null,
      subtotal: firstItem.price * 2 + secondItem.price,
      discountAmount: 0,
      totalAmount: firstItem.price * 2 + secondItem.price,
      status: "COMPLETED" as const,
      stockDeducted: true,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
      items: [
        {
          id: "oi-seed-1",
          orderId: "ord-seed-1",
          menuItemId: firstItem.id,
          menuItemName: firstItem.name,
          variant: firstItem.variants?.options[0] ?? null,
          quantity: 2,
          unitPrice: firstItem.price,
          originalUnitPrice: firstItem.originalPrice ?? firstItem.price,
          lineTotal: firstItem.price * 2,
          notes: null,
        },
        {
          id: "oi-seed-2",
          orderId: "ord-seed-1",
          menuItemId: secondItem.id,
          menuItemName: secondItem.name,
          variant: secondItem.variants?.options[0] ?? null,
          quantity: 1,
          unitPrice: secondItem.price,
          originalUnitPrice: secondItem.originalPrice ?? secondItem.price,
          lineTotal: secondItem.price,
          notes: null,
        },
      ],
    },
    {
      id: "ord-seed-2",
      orderCode: "FD-2602",
      customerName: "Nadia Kusuma",
      customerPhone: "081344556677",
      orderType: "Takeaway",
      tableOrAddress: "Ambil di Kasir",
      notes: "",
      promoCode: null,
      subtotal: thirdItem.price * 2,
      discountAmount: 0,
      totalAmount: thirdItem.price * 2,
      status: "COMPLETED" as const,
      stockDeducted: true,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
      items: [
        {
          id: "oi-seed-3",
          orderId: "ord-seed-2",
          menuItemId: thirdItem.id,
          menuItemName: thirdItem.name,
          variant: thirdItem.variants?.options[0] ?? null,
          quantity: 2,
          unitPrice: thirdItem.price,
          originalUnitPrice: thirdItem.originalPrice ?? thirdItem.price,
          lineTotal: thirdItem.price * 2,
          notes: null,
        },
      ],
    },
    {
      id: "ord-seed-3",
      orderCode: "FD-2603",
      customerName: "Dimas Wijaya",
      customerPhone: "085711223344",
      orderType: "Dine-In",
      tableOrAddress: "Meja 02",
      notes: "Extra shot",
      promoCode: null,
      subtotal: firstItem.price + thirdItem.price,
      discountAmount: 0,
      totalAmount: firstItem.price + thirdItem.price,
      status: "PENDING" as const,
      stockDeducted: false,
      createdAt: now,
      updatedAt: now,
      items: [
        {
          id: "oi-seed-4",
          orderId: "ord-seed-3",
          menuItemId: firstItem.id,
          menuItemName: firstItem.name,
          variant: firstItem.variants?.options[0] ?? null,
          quantity: 1,
          unitPrice: firstItem.price,
          originalUnitPrice: firstItem.originalPrice ?? firstItem.price,
          lineTotal: firstItem.price,
          notes: null,
        },
        {
          id: "oi-seed-5",
          orderId: "ord-seed-3",
          menuItemId: thirdItem.id,
          menuItemName: thirdItem.name,
          variant: thirdItem.variants?.options[0] ?? null,
          quantity: 1,
          unitPrice: thirdItem.price,
          originalUnitPrice: thirdItem.originalPrice ?? thirdItem.price,
          lineTotal: thirdItem.price,
          notes: null,
        },
      ],
    },
  ];

  const seededUsers = [
    {
      id: "usr-owner-1",
      name: "Owner FOODORA",
      email: "owner@foodora.id",
      passwordHash: hashPassword("Owner123!"),
      role: "OWNER" as const,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-admin-1",
      name: "Admin Operasional",
      email: "admin@foodora.id",
      passwordHash: hashPassword("Admin123!"),
      role: "ADMIN" as const,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-staff-1",
      name: "Barista & Kasir",
      email: "staff@foodora.id",
      passwordHash: hashPassword("Staff123!"),
      role: "STAFF" as const,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    cafeSettings: {
      ...RESTAURANT_INFO,
      logoUrl: "",
      isCafeOpen: true,
      serviceInfo: "Dine-In · Takeaway · Free Wi-Fi · Work Friendly",
      updatedAt: now,
    },
    categories: seededCategories,
    menuItems: seededMenus,
    stockLogs: [],
    promotions: seededPromos,
    orders: seededOrders,
    mediaAssets: seededMedia,
    users: seededUsers,
    sessions: [],
  };
}

function readLocalDb(): FoodoraDatabaseState {
  if (!fs.existsSync(LOCAL_DB_FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const seed = createInitialSeed();
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(LOCAL_DB_FILE, "utf8");
  return JSON.parse(raw) as FoodoraDatabaseState;
}

function writeLocalDb(state: FoodoraDatabaseState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(state, null, 2), "utf8");
}

function getDrizzleDb() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const sql = neon(url);
  return drizzle(sql, { schema });
}

let neonSeeded = false;

async function ensureNeonSeeded() {
  const db = getDrizzleDb();
  if (!db || neonSeeded) return;
  const existingSettings = await db.select().from(schema.cafeSettings).limit(1);
  if (existingSettings.length > 0) {
    neonSeeded = true;
    return;
  }

  const seed = createInitialSeed();
  await db.insert(schema.cafeSettings).values({
    ...seed.cafeSettings,
    updatedAt: new Date(seed.cafeSettings.updatedAt),
  });
  for (const cat of seed.categories) {
    await db.insert(schema.categories).values({
      ...cat,
      createdAt: new Date(cat.createdAt),
      updatedAt: new Date(cat.updatedAt),
    });
  }
  for (const item of seed.menuItems) {
    await db.insert(schema.menuItems).values({
      ...item,
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt),
    });
  }
  for (const promo of seed.promotions) {
    await db.insert(schema.promotions).values({
      ...promo,
      createdAt: new Date(promo.createdAt),
      updatedAt: new Date(promo.updatedAt),
    });
  }
  for (const media of seed.mediaAssets) {
    await db.insert(schema.mediaAssets).values({
      ...media,
      createdAt: new Date(media.createdAt),
    });
  }
  for (const usr of seed.users) {
    await db.insert(schema.adminUsers).values({
      ...usr,
      createdAt: new Date(usr.createdAt),
      updatedAt: new Date(usr.updatedAt),
    });
  }
  for (const ord of seed.orders) {
    const { items, ...orderHeader } = ord;
    await db.insert(schema.orders).values({
      ...orderHeader,
      createdAt: new Date(orderHeader.createdAt),
      updatedAt: new Date(orderHeader.updatedAt),
    });
    for (const oi of items) {
      await db.insert(schema.orderItems).values(oi);
    }
  }
  neonSeeded = true;
}

export async function loadDbState(): Promise<FoodoraDatabaseState> {
  const db = getDrizzleDb();
  if (!db) {
    return readLocalDb();
  }

  await ensureNeonSeeded();
  const [
    settingsRows,
    catRows,
    menuRows,
    stockLogRows,
    promoRows,
    orderRows,
    orderItemRows,
    mediaRows,
    userRows,
    sessionRows,
  ] = await Promise.all([
    db.select().from(schema.cafeSettings).limit(1),
    db.select().from(schema.categories),
    db.select().from(schema.menuItems),
    db.select().from(schema.stockLogs),
    db.select().from(schema.promotions),
    db.select().from(schema.orders),
    db.select().from(schema.orderItems),
    db.select().from(schema.mediaAssets),
    db.select().from(schema.adminUsers),
    db.select().from(schema.adminSessions),
  ]);

  const itemsByOrder = new Map<string, FoodoraDatabaseState["orders"][number]["items"]>();
  for (const oi of orderItemRows) {
    const list = itemsByOrder.get(oi.orderId) ?? [];
    list.push(oi);
    itemsByOrder.set(oi.orderId, list);
  }

  return {
    cafeSettings: {
      ...settingsRows[0],
      updatedAt: settingsRows[0].updatedAt.toISOString(),
    },
    categories: catRows.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
    menuItems: menuRows.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    })),
    stockLogs: stockLogRows.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    })),
    promotions: promoRows.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
    orders: orderRows.map((o) => ({
      ...o,
      items: itemsByOrder.get(o.id) ?? [],
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    })),
    mediaAssets: mediaRows.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
    users: userRows.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    })),
    sessions: sessionRows.map((s) => ({
      ...s,
      expiresAt: s.expiresAt.toISOString(),
      createdAt: s.createdAt.toISOString(),
    })),
  };
}

export async function mutateDbState<T>(
  mutator: (state: FoodoraDatabaseState) => T | Promise<T>
): Promise<T> {
  const db = getDrizzleDb();
  if (!db) {
    const state = readLocalDb();
    const result = await mutator(state);
    writeLocalDb(state);
    return result;
  }

  // When Neon PostgreSQL is active, load current state, apply mutation, and sync changed tables
  const state = await loadDbState();
  const result = await mutator(state);

  // Sync settings
  await db
    .update(schema.cafeSettings)
    .set({
      ...state.cafeSettings,
      updatedAt: new Date(state.cafeSettings.updatedAt),
    })
    .where(eq(schema.cafeSettings.id, state.cafeSettings.id));

  // Upsert / sync collections cleanly
  await db.delete(schema.adminSessions);
  if (state.sessions.length > 0) {
    await db.insert(schema.adminSessions).values(
      state.sessions.map((s) => ({
        ...s,
        expiresAt: new Date(s.expiresAt),
        createdAt: new Date(s.createdAt),
      }))
    );
  }

  await db.delete(schema.orderItems);
  await db.delete(schema.orders);
  await db.delete(schema.stockLogs);
  await db.delete(schema.menuItems);
  await db.delete(schema.categories);
  await db.delete(schema.promotions);
  await db.delete(schema.mediaAssets);
  await db.delete(schema.adminUsers);

  if (state.categories.length > 0) {
    await db.insert(schema.categories).values(
      state.categories.map((c) => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
      }))
    );
  }
  if (state.menuItems.length > 0) {
    await db.insert(schema.menuItems).values(
      state.menuItems.map((m) => ({
        ...m,
        createdAt: new Date(m.createdAt),
        updatedAt: new Date(m.updatedAt),
      }))
    );
  }
  if (state.stockLogs.length > 0) {
    await db.insert(schema.stockLogs).values(
      state.stockLogs.map((l) => ({
        ...l,
        createdAt: new Date(l.createdAt),
      }))
    );
  }
  if (state.promotions.length > 0) {
    await db.insert(schema.promotions).values(
      state.promotions.map((p) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      }))
    );
  }
  if (state.mediaAssets.length > 0) {
    await db.insert(schema.mediaAssets).values(
      state.mediaAssets.map((m) => ({
        ...m,
        createdAt: new Date(m.createdAt),
      }))
    );
  }
  if (state.users.length > 0) {
    await db.insert(schema.adminUsers).values(
      state.users.map((u) => ({
        ...u,
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(u.updatedAt),
      }))
    );
  }
  for (const o of state.orders) {
    const { items, ...header } = o;
    await db.insert(schema.orders).values({
      ...header,
      createdAt: new Date(header.createdAt),
      updatedAt: new Date(header.updatedAt),
    });
    if (items.length > 0) {
      await db.insert(schema.orderItems).values(items);
    }
  }

  return result;
}

export function isUsingNeonDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
