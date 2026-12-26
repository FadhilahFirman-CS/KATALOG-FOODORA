import crypto from "node:crypto";
import { Hono, type Context, type Next } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { z } from "zod";
import type { OrderStatus, StockStatus, UserRole } from "../db/schema";
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  hasRolePermission,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  verifyPassword,
} from "./auth";
import { isUsingNeonDatabase, loadDbState, mutateDbState } from "./dbStore";
import {
  computeEffectiveItemPricing,
  computePromoCodeDiscount,
  isPromoCurrentlyValid,
} from "./pricing";
import type { AdminUserRecord, MenuItemRecord } from "./types";

type Variables = {
  currentUser: AdminUserRecord;
};

export const app = new Hono<{ Variables: Variables }>().basePath("/api");

// Helper: Resolve authenticated user from HttpOnly session cookie
async function resolveSessionUser(
  token: string | undefined
): Promise<AdminUserRecord | null> {
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  const state = await loadDbState();
  const now = Date.now();
  const session = state.sessions.find(
    (s) => s.tokenHash === tokenHash && new Date(s.expiresAt).getTime() > now
  );
  if (!session) return null;
  const user = state.users.find((u) => u.id === session.userId && u.isActive);
  return user ?? null;
}

function requireRoles(roles: UserRole[]) {
  return async (
    c: Context<{ Variables: Variables }>,
    next: Next
  ) => {
    const token = getCookie(c, SESSION_COOKIE_NAME);
    const user = await resolveSessionUser(token);
    if (!user) {
      return c.json({ error: "Sesi tidak valid atau telah berakhir." }, 401);
    }
    if (!hasRolePermission(user.role, roles)) {
      return c.json(
        { error: "Anda tidak memiliki izin untuk melakukan tindakan ini." },
        403
      );
    }
    c.set("currentUser", user);
    await next();
  };
}

// ---------------------------------------------------------------------------
// HEALTH
// ---------------------------------------------------------------------------
app.get("/health", (c) => {
  return c.json({
    ok: true,
    storage: isUsingNeonDatabase() ? "neon-postgresql" : "local-json-persistence",
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// PUBLIC STOREFRONT & CHECKOUT
// ---------------------------------------------------------------------------
app.get("/public/storefront", async (c) => {
  const state = await loadDbState();
  const now = new Date();

  const activeCategories = state.categories
    .filter((cat) => cat.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const activeCatMap = new Map(activeCategories.map((cat) => [cat.id, cat.name]));
  const activePromos = state.promotions.filter((p) => isPromoCurrentlyValid(p, now));

  const publicMenus = state.menuItems
    .filter(
      (item) =>
        item.isPublished &&
        item.stockStatus !== "NONAKTIF" &&
        activeCatMap.has(item.categoryId)
    )
    .map((item) => {
      const pricing = computeEffectiveItemPricing(item, activePromos, now);
      return {
        id: item.id,
        categoryId: item.categoryId,
        categoryName: activeCatMap.get(item.categoryId) ?? "Menu",
        name: item.name,
        slug: item.slug,
        shortDesc: item.shortDesc,
        description: item.description,
        price: pricing.effectivePrice,
        originalPrice: pricing.displayOriginalPrice,
        appliedPromoName: pricing.appliedPromoName,
        imageUrl: item.imageUrl,
        galleryUrls: item.galleryUrls,
        stockStatus: item.stockStatus,
        stockCount: item.stockCount,
        isUnlimitedStock: item.isUnlimitedStock,
        isAvailable:
          item.stockStatus === "READY" || item.stockStatus === "PRE-ORDER",
        isFeatured: item.isFeatured,
        badges: item.badges,
        variants: item.variants ?? undefined,
      };
    });

  const publicPromos = activePromos.map((p) => ({
    id: p.id,
    badge: p.badge,
    title: p.name,
    subtitle: p.subtitle,
    tag: p.code
      ? `Kode: ${p.code}`
      : p.discountType === "PERCENTAGE"
        ? `Diskon ${p.discountValue}%`
        : `Hemat Rp ${p.discountValue.toLocaleString("id-ID")}`,
    code: p.code,
    discountType: p.discountType,
    discountValue: p.discountValue,
    minTransaction: p.minTransaction,
    imageUrl:
      p.imageUrl ||
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    isActive: p.isActive,
  }));

  return c.json({
    restaurant: state.cafeSettings,
    categories: activeCategories,
    menuItems: publicMenus,
    promotions: publicPromos,
  });
});

const validatePromoSchema = z.object({
  code: z.string().trim().min(1),
  subtotal: z.number().int().nonnegative(),
});

app.post("/public/promo/validate", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = validatePromoSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ valid: false, error: "Input promo tidak valid." }, 400);
  }

  const state = await loadDbState();
  const codeUpper = parsed.data.code.toUpperCase();
  const promo = state.promotions.find(
    (p) => p.code && p.code.toUpperCase() === codeUpper
  );
  const result = computePromoCodeDiscount(parsed.data.subtotal, promo);
  if (result.error) {
    return c.json({ valid: false, error: result.error }, 400);
  }
  return c.json({
    valid: true,
    promoName: promo?.name ?? codeUpper,
    discountAmount: result.discountAmount,
  });
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, "Nama pemesan wajib diisi."),
  customerPhone: z.string().trim().optional().default(""),
  orderType: z.enum(["Dine-In", "Takeaway"]).default("Dine-In"),
  tableOrAddress: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
  promoCode: z.string().trim().optional().nullable(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
        variant: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
      })
    )
    .min(1, "Minimal pilih 1 menu."),
});

app.post("/public/orders", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid." },
      400
    );
  }

  const payload = parsed.data;
  try {
    const created = await mutateDbState((state) => {
      if (!state.cafeSettings.isCafeOpen) {
        throw new Error("CAFE_CLOSED");
      }

      const now = new Date();
      const activePromos = state.promotions.filter((p) =>
        isPromoCurrentlyValid(p, now)
      );

      let subtotal = 0;
      const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
      const orderCode = `FD-${Math.floor(1000 + Math.random() * 9000)}`;

      const builtItems = payload.items.map((reqItem, idx) => {
        const menu = state.menuItems.find((m) => m.id === reqItem.menuItemId);
        if (!menu || !menu.isPublished || menu.stockStatus === "NONAKTIF") {
          throw new Error(`MENU_UNAVAILABLE:${reqItem.menuItemId}`);
        }
        if (menu.stockStatus === "HABIS" || !menu.isAvailable) {
          throw new Error(`MENU_OUT_OF_STOCK:${menu.name}`);
        }
        if (
          !menu.isUnlimitedStock &&
          menu.stockCount !== null &&
          menu.stockCount < reqItem.quantity
        ) {
          throw new Error(
            `INSUFFICIENT_STOCK:${menu.name}:${menu.stockCount}`
          );
        }

        const pricing = computeEffectiveItemPricing(menu, activePromos, now);
        const lineTotal = pricing.effectivePrice * reqItem.quantity;
        subtotal += lineTotal;

        return {
          id: `oi-${orderId}-${idx + 1}`,
          orderId,
          menuItemId: menu.id,
          menuItemName: menu.name,
          variant: reqItem.variant ?? null,
          quantity: reqItem.quantity,
          unitPrice: pricing.effectivePrice,
          originalUnitPrice: pricing.displayOriginalPrice ?? pricing.effectivePrice,
          lineTotal,
          notes: reqItem.notes ?? null,
        };
      });

      let discountAmount = 0;
      let appliedCode: string | null = null;
      if (payload.promoCode && payload.promoCode.trim() !== "") {
        const codeUpper = payload.promoCode.trim().toUpperCase();
        const promo = state.promotions.find(
          (p) => p.code && p.code.toUpperCase() === codeUpper
        );
        const promoRes = computePromoCodeDiscount(subtotal, promo, now);
        if (promoRes.error) {
          throw new Error(`PROMO_INVALID:${promoRes.error}`);
        }
        discountAmount = promoRes.discountAmount;
        appliedCode = codeUpper;
        if (promo) {
          promo.usageCount += 1;
          promo.updatedAt = now.toISOString();
        }
      }

      const totalAmount = Math.max(0, subtotal - discountAmount);
      const newOrder = {
        id: orderId,
        orderCode,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        orderType: payload.orderType,
        tableOrAddress: payload.tableOrAddress,
        notes: payload.notes,
        promoCode: appliedCode,
        subtotal,
        discountAmount,
        totalAmount,
        status: "PENDING" as OrderStatus,
        stockDeducted: false,
        items: builtItems,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      state.orders.unshift(newOrder);
      return newOrder;
    });

    return c.json({ order: created }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal membuat pesanan.";
    if (msg === "CAFE_CLOSED") {
      return c.json(
        { error: "Maaf, cafe sedang tutup dan tidak menerima pesanan saat ini." },
        400
      );
    }
    if (msg.startsWith("MENU_OUT_OF_STOCK:")) {
      return c.json(
        { error: `Menu "${msg.split(":")[1]}" sedang habis.` },
        400
      );
    }
    if (msg.startsWith("INSUFFICIENT_STOCK:")) {
      const [, name, remaining] = msg.split(":");
      return c.json(
        { error: `Stok "${name}" tersisa ${remaining} porsi.` },
        400
      );
    }
    if (msg.startsWith("PROMO_INVALID:")) {
      return c.json({ error: msg.replace("PROMO_INVALID:", "") }, 400);
    }
    return c.json({ error: "Terjadi kesalahan saat memproses pesanan." }, 400);
  }
});

// ---------------------------------------------------------------------------
// AUTHENTICATION
// ---------------------------------------------------------------------------
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

app.post("/auth/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Email atau kata sandi tidak valid." }, 400);
  }

  const emailLower = parsed.data.email.trim().toLowerCase();
  const state = await loadDbState();
  const user = state.users.find(
    (u) => u.email.toLowerCase() === emailLower && u.isActive
  );

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return c.json({ error: "Email atau kata sandi salah." }, 401);
  }

  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  await mutateDbState((s) => {
    // Prune expired sessions
    s.sessions = s.sessions.filter(
      (sess) => new Date(sess.expiresAt).getTime() > Date.now()
    );
    s.sessions.push({
      id: `sess-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      tokenHash,
      expiresAt: expiresAt.toISOString(),
      createdAt: now.toISOString(),
    });
  });

  setCookie(c, SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: process.env.NODE_ENV === "production",
  });

  return c.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

app.post("/auth/logout", async (c) => {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (token) {
    const tokenHash = hashSessionToken(token);
    await mutateDbState((s) => {
      s.sessions = s.sessions.filter((sess) => sess.tokenHash !== tokenHash);
    });
  }
  deleteCookie(c, SESSION_COOKIE_NAME, { path: "/" });
  return c.json({ ok: true });
});

app.get("/auth/me", async (c) => {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  const user = await resolveSessionUser(token);
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  return c.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// ---------------------------------------------------------------------------
// ADMIN: DASHBOARD OVERVIEW & SALES ANALYTICS
// ---------------------------------------------------------------------------
app.get(
  "/admin/overview",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const state = await loadDbState();
    const validOrders = state.orders.filter((o) => o.status !== "CANCELLED");
    const completedOrders = state.orders.filter((o) => o.status === "COMPLETED");
    const pendingOrders = state.orders.filter((o) => o.status === "PENDING");

    const totalSales = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const activeProducts = state.menuItems.filter(
      (m) => m.isPublished && m.stockStatus !== "NONAKTIF"
    ).length;
    const outOfStockProducts = state.menuItems.filter(
      (m) => m.stockStatus === "HABIS" || !m.isAvailable
    ).length;
    const lowStockItems = state.menuItems.filter(
      (m) =>
        !m.isUnlimitedStock &&
        m.stockCount !== null &&
        m.stockCount > 0 &&
        m.stockCount <= m.lowStockThreshold
    );

    // Best-selling menu aggregation from actual orders
    const salesMap = new Map<
      string,
      { menuItemId: string; name: string; quantity: number; revenue: number }
    >();
    for (const order of validOrders) {
      for (const item of order.items) {
        const current = salesMap.get(item.menuItemId) ?? {
          menuItemId: item.menuItemId,
          name: item.menuItemName,
          quantity: 0,
          revenue: 0,
        };
        current.quantity += item.quantity;
        current.revenue += item.lineTotal;
        salesMap.set(item.menuItemId, current);
      }
    }
    const topSellingItems = [...salesMap.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Daily sales (last 7 days)
    const dailySales: { label: string; total: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
      });
      const dayOrders = validOrders.filter((o) =>
        o.createdAt.startsWith(dayKey)
      );
      dailySales.push({
        label: dayLabel,
        total: dayOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: dayOrders.length,
      });
    }

    // Weekly sales (last 4 weeks)
    const weeklySales: { label: string; total: number; orders: number }[] = [];
    const nowMs = Date.now();
    for (let w = 3; w >= 0; w--) {
      const endMs = nowMs - w * 7 * 24 * 60 * 60 * 1000;
      const startMs = endMs - 7 * 24 * 60 * 60 * 1000;
      const weekOrders = validOrders.filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return t >= startMs && t < endMs;
      });
      weeklySales.push({
        label: w === 0 ? "Minggu Ini" : `${w} Minggu Lalu`,
        total: weekOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: weekOrders.length,
      });
    }

    // Monthly sales (last 6 months)
    const monthlySales: { label: string; total: number; orders: number }[] = [];
    for (let m = 5; m >= 0; m--) {
      const d = new Date();
      d.setMonth(d.getMonth() - m);
      const monthKey = d.toISOString().slice(0, 7);
      const monthLabel = d.toLocaleDateString("id-ID", { month: "short" });
      const mOrders = validOrders.filter((o) =>
        o.createdAt.startsWith(monthKey)
      );
      monthlySales.push({
        label: monthLabel,
        total: mOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: mOrders.length,
      });
    }

    const activePromotions = state.promotions.filter((p) =>
      isPromoCurrentlyValid(p)
    );

    return c.json({
      metrics: {
        totalSales,
        totalOrders: state.orders.length,
        pendingOrders: pendingOrders.length,
        completedOrders: completedOrders.length,
        activeProducts,
        outOfStockProducts,
        lowStockCount: lowStockItems.length,
      },
      lowStockItems,
      topSellingItems,
      charts: {
        daily: dailySales,
        weekly: weeklySales,
        monthly: monthlySales,
      },
      recentOrders: state.orders.slice(0, 6),
      activePromotions,
    });
  }
);

// ---------------------------------------------------------------------------
// ADMIN: MENUS CRUD
// ---------------------------------------------------------------------------
const menuPayloadSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2),
  shortDesc: z.string().trim().min(2),
  description: z.string().trim().min(2),
  price: z.number().int().nonnegative(),
  originalPrice: z.number().int().nonnegative().nullable().optional(),
  imageUrl: z.string().min(1),
  galleryUrls: z.array(z.string()).optional(),
  stockStatus: z.enum(["READY", "HABIS", "PRE-ORDER", "NONAKTIF"]).default("READY"),
  stockCount: z.number().int().nonnegative().nullable().optional(),
  isUnlimitedStock: z.boolean().default(true),
  lowStockThreshold: z.number().int().nonnegative().default(5),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  badges: z.array(z.string()).optional(),
  variants: z
    .object({
      label: z.string().min(1),
      options: z.array(z.string().min(1)).min(1),
    })
    .nullable()
    .optional(),
});

app.get("/admin/menus", requireRoles(["OWNER", "ADMIN", "STAFF"]), async (c) => {
  const state = await loadDbState();
  return c.json({ menus: state.menuItems, categories: state.categories });
});

app.post("/admin/menus", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = menuPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message ?? "Data menu tidak valid." },
      400
    );
  }
  const d = parsed.data;
  const now = new Date().toISOString();
  const created = await mutateDbState((state) => {
    const newItem: MenuItemRecord = {
      id: `menu-${crypto.randomUUID().slice(0, 8)}`,
      categoryId: d.categoryId,
      name: d.name,
      slug: d.slug,
      shortDesc: d.shortDesc,
      description: d.description,
      price: d.price,
      originalPrice: d.originalPrice ?? null,
      imageUrl: d.imageUrl,
      galleryUrls: d.galleryUrls && d.galleryUrls.length > 0 ? d.galleryUrls : [d.imageUrl],
      stockStatus: d.stockStatus,
      stockCount: d.isUnlimitedStock ? null : (d.stockCount ?? 0),
      isUnlimitedStock: d.isUnlimitedStock,
      lowStockThreshold: d.lowStockThreshold,
      isAvailable: d.stockStatus === "READY" || d.stockStatus === "PRE-ORDER",
      isPublished: d.isPublished,
      isFeatured: d.isFeatured,
      badges: d.badges ?? [],
      variants: d.variants ?? null,
      createdAt: now,
      updatedAt: now,
    };
    state.menuItems.unshift(newItem);
    return newItem;
  });
  return c.json({ menu: created }, 201);
});

app.patch("/admin/menus/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = menuPayloadSchema.partial().safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data pembaruan menu tidak valid." }, 400);
  }
  const d = parsed.data;
  const updated = await mutateDbState((state) => {
    const item = state.menuItems.find((m) => m.id === id);
    if (!item) return null;
    Object.assign(item, d);
    if (d.stockStatus !== undefined) {
      item.isAvailable =
        d.stockStatus === "READY" || d.stockStatus === "PRE-ORDER";
    }
    if (d.isUnlimitedStock === true) {
      item.stockCount = null;
    }
    item.updatedAt = new Date().toISOString();
    return item;
  });
  if (!updated) return c.json({ error: "Menu tidak ditemukan." }, 404);
  return c.json({ menu: updated });
});

app.delete("/admin/menus/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const removed = await mutateDbState((state) => {
    const idx = state.menuItems.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    state.menuItems.splice(idx, 1);
    return true;
  });
  if (!removed) return c.json({ error: "Menu tidak ditemukan." }, 404);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// ADMIN: STOCK & AVAILABILITY
// ---------------------------------------------------------------------------
const stockUpdateSchema = z.object({
  stockStatus: z.enum(["READY", "HABIS", "PRE-ORDER", "NONAKTIF"]),
  stockCount: z.number().int().nonnegative().nullable().optional(),
  isUnlimitedStock: z.boolean().optional(),
  lowStockThreshold: z.number().int().nonnegative().optional(),
  reason: z.string().trim().optional().default("Pembaruan manual admin"),
});

app.patch(
  "/admin/menus/:id/stock",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const id = c.req.param("id");
    const currentUser = c.get("currentUser");
    const body = await c.req.json().catch(() => null);
    const parsed = stockUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "Data stok tidak valid." }, 400);
    }

    const d = parsed.data;
    const updated = await mutateDbState((state) => {
      const item = state.menuItems.find((m) => m.id === id);
      if (!item) return null;

      const prevStock = item.stockCount;
      const prevStatus = item.stockStatus;

      if (d.isUnlimitedStock !== undefined) {
        item.isUnlimitedStock = d.isUnlimitedStock;
      }
      if (d.lowStockThreshold !== undefined) {
        item.lowStockThreshold = d.lowStockThreshold;
      }
      item.stockCount = item.isUnlimitedStock
        ? null
        : (d.stockCount ?? item.stockCount ?? 0);
      item.stockStatus = d.stockStatus as StockStatus;
      item.isAvailable =
        item.stockStatus === "READY" || item.stockStatus === "PRE-ORDER";
      item.updatedAt = new Date().toISOString();

      state.stockLogs.unshift({
        id: `stk-${crypto.randomUUID().slice(0, 8)}`,
        menuItemId: item.id,
        menuItemName: item.name,
        previousStock: prevStock,
        newStock: item.stockCount,
        previousStatus: prevStatus,
        newStatus: item.stockStatus,
        changeReason: d.reason,
        changedBy: currentUser.name,
        createdAt: new Date().toISOString(),
      });

      return item;
    });

    if (!updated) return c.json({ error: "Menu tidak ditemukan." }, 404);
    return c.json({ menu: updated });
  }
);

app.get(
  "/admin/stock-logs",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const state = await loadDbState();
    return c.json({ logs: state.stockLogs.slice(0, 50) });
  }
);

// ---------------------------------------------------------------------------
// ADMIN: CATEGORIES CRUD
// ---------------------------------------------------------------------------
const categorySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2),
  sortOrder: z.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
  iconName: z.string().default("Coffee"),
  imageUrl: z.string().min(1),
});

app.get(
  "/admin/categories",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const state = await loadDbState();
    const sorted = [...state.categories].sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
    return c.json({ categories: sorted });
  }
);

app.post("/admin/categories", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data kategori tidak valid." }, 400);
  }
  const now = new Date().toISOString();
  const created = await mutateDbState((state) => {
    const cat = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    state.categories.push(cat);
    return cat;
  });
  return c.json({ category: created }, 201);
});

app.patch("/admin/categories/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = categorySchema.partial().safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data kategori tidak valid." }, 400);
  }
  const updated = await mutateDbState((state) => {
    const cat = state.categories.find((x) => x.id === id);
    if (!cat) return null;
    Object.assign(cat, parsed.data);
    cat.updatedAt = new Date().toISOString();
    return cat;
  });
  if (!updated) return c.json({ error: "Kategori tidak ditemukan." }, 404);
  return c.json({ category: updated });
});

app.delete("/admin/categories/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const res = await mutateDbState((state) => {
    const inUse = state.menuItems.some((m) => m.categoryId === id);
    if (inUse) return { error: "IN_USE" as const };
    const idx = state.categories.findIndex((x) => x.id === id);
    if (idx === -1) return { error: "NOT_FOUND" as const };
    state.categories.splice(idx, 1);
    return { ok: true as const };
  });
  if (res.error === "IN_USE") {
    return c.json(
      { error: "Kategori masih digunakan oleh menu dan tidak dapat dihapus." },
      400
    );
  }
  if (res.error === "NOT_FOUND") {
    return c.json({ error: "Kategori tidak ditemukan." }, 404);
  }
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// ADMIN: PROMOTIONS CRUD
// ---------------------------------------------------------------------------
const promoSchema = z.object({
  name: z.string().trim().min(2),
  code: z.string().trim().nullable().optional(),
  badge: z.string().trim().default("PROMO"),
  subtitle: z.string().trim().default(""),
  discountType: z.enum(["PERCENTAGE", "FIXED", "SPECIAL_PRICE"]),
  discountValue: z.number().int().nonnegative(),
  targetType: z.enum(["ALL", "CATEGORY", "PRODUCT"]).default("ALL"),
  targetId: z.string().nullable().optional(),
  minTransaction: z.number().int().nonnegative().default(0),
  usageLimit: z.number().int().positive().nullable().optional(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  imageUrl: z.string().default(""),
  isActive: z.boolean().default(true),
});

app.get(
  "/admin/promotions",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const state = await loadDbState();
    return c.json({ promotions: state.promotions });
  }
);

app.post("/admin/promotions", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = promoSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data promosi tidak valid." }, 400);
  }
  const now = new Date().toISOString();
  const created = await mutateDbState((state) => {
    const promo = {
      id: `promo-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      code: parsed.data.code ? parsed.data.code.toUpperCase() : null,
      targetId: parsed.data.targetId ?? null,
      usageLimit: parsed.data.usageLimit ?? null,
      usageCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    state.promotions.unshift(promo);
    return promo;
  });
  return c.json({ promotion: created }, 201);
});

app.patch("/admin/promotions/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = promoSchema.partial().safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data promosi tidak valid." }, 400);
  }
  const updated = await mutateDbState((state) => {
    const p = state.promotions.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, parsed.data);
    if (parsed.data.code !== undefined) {
      p.code = parsed.data.code ? parsed.data.code.toUpperCase() : null;
    }
    p.updatedAt = new Date().toISOString();
    return p;
  });
  if (!updated) return c.json({ error: "Promosi tidak ditemukan." }, 404);
  return c.json({ promotion: updated });
});

app.delete("/admin/promotions/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const removed = await mutateDbState((state) => {
    const idx = state.promotions.findIndex((x) => x.id === id);
    if (idx === -1) return false;
    state.promotions.splice(idx, 1);
    return true;
  });
  if (!removed) return c.json({ error: "Promosi tidak ditemukan." }, 404);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// ADMIN: ORDERS MANAGEMENT
// ---------------------------------------------------------------------------
app.get("/admin/orders", requireRoles(["OWNER", "ADMIN", "STAFF"]), async (c) => {
  const statusFilter = c.req.query("status") ?? "ALL";
  const search = (c.req.query("search") ?? "").trim().toLowerCase();
  const dateFrom = c.req.query("from");
  const dateTo = c.req.query("to");

  const state = await loadDbState();
  const filtered = state.orders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
    if (
      search &&
      !o.orderCode.toLowerCase().includes(search) &&
      !o.customerName.toLowerCase().includes(search) &&
      !o.customerPhone.toLowerCase().includes(search)
    ) {
      return false;
    }
    if (dateFrom && o.createdAt.slice(0, 10) < dateFrom) return false;
    if (dateTo && o.createdAt.slice(0, 10) > dateTo) return false;
    return true;
  });

  return c.json({ orders: filtered });
});

const orderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY FOR PICKUP",
    "COMPLETED",
    "CANCELLED",
  ]),
});

app.patch(
  "/admin/orders/:id/status",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const id = c.req.param("id");
    const currentUser = c.get("currentUser");
    const body = await c.req.json().catch(() => null);
    const parsed = orderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "Status pesanan tidak valid." }, 400);
    }

    const nextStatus = parsed.data.status;
    const shouldDeduct =
      nextStatus === "CONFIRMED" ||
      nextStatus === "PREPARING" ||
      nextStatus === "READY FOR PICKUP" ||
      nextStatus === "COMPLETED";

    const updated = await mutateDbState((state) => {
      const order = state.orders.find((o) => o.id === id);
      if (!order) return null;

      order.status = nextStatus;
      order.updatedAt = new Date().toISOString();

      if (shouldDeduct && !order.stockDeducted) {
        for (const oi of order.items) {
          const menu = state.menuItems.find((m) => m.id === oi.menuItemId);
          if (!menu || menu.isUnlimitedStock || menu.stockCount === null) continue;
          const prevStock = menu.stockCount;
          const prevStatus = menu.stockStatus;
          const nextStock = Math.max(0, prevStock - oi.quantity);
          menu.stockCount = nextStock;
          if (nextStock === 0) {
            menu.stockStatus = "HABIS";
            menu.isAvailable = false;
          }
          menu.updatedAt = new Date().toISOString();

          state.stockLogs.unshift({
            id: `stk-${crypto.randomUUID().slice(0, 8)}`,
            menuItemId: menu.id,
            menuItemName: menu.name,
            previousStock: prevStock,
            newStock: nextStock,
            previousStatus: prevStatus,
            newStatus: menu.stockStatus,
            changeReason: `Pengurangan otomatis pesanan ${order.orderCode}`,
            changedBy: currentUser.name,
            createdAt: new Date().toISOString(),
          });
        }
        order.stockDeducted = true;
      }

      return order;
    });

    if (!updated) return c.json({ error: "Pesanan tidak ditemukan." }, 404);
    return c.json({ order: updated });
  }
);

// ---------------------------------------------------------------------------
// ADMIN: MEDIA GALLERY
// ---------------------------------------------------------------------------
const mediaSchema = z.object({
  title: z.string().trim().min(1),
  url: z.string().min(1),
  categoryTag: z.string().default("general"),
  menuItemId: z.string().nullable().optional(),
  isPrimary: z.boolean().default(false),
  fileSizeKb: z.number().int().nonnegative().default(0),
  mimeType: z.string().default("image/webp"),
});

app.get("/admin/media", requireRoles(["OWNER", "ADMIN", "STAFF"]), async (c) => {
  const state = await loadDbState();
  return c.json({ media: state.mediaAssets });
});

app.post("/admin/media", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = mediaSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data aset gambar tidak valid." }, 400);
  }
  const d = parsed.data;
  const created = await mutateDbState((state) => {
    const asset = {
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      title: d.title,
      url: d.url,
      categoryTag: d.categoryTag,
      menuItemId: d.menuItemId ?? null,
      isPrimary: d.isPrimary,
      fileSizeKb: d.fileSizeKb,
      mimeType: d.mimeType,
      createdAt: new Date().toISOString(),
    };
    if (d.menuItemId && d.isPrimary) {
      for (const m of state.mediaAssets) {
        if (m.menuItemId === d.menuItemId) m.isPrimary = false;
      }
      const menu = state.menuItems.find((item) => item.id === d.menuItemId);
      if (menu) {
        menu.imageUrl = d.url;
        if (!menu.galleryUrls.includes(d.url)) {
          menu.galleryUrls.unshift(d.url);
        }
        menu.updatedAt = new Date().toISOString();
      }
    }
    state.mediaAssets.unshift(asset);
    return asset;
  });
  return c.json({ media: created }, 201);
});

app.patch(
  "/admin/media/:id/primary",
  requireRoles(["OWNER", "ADMIN"]),
  async (c) => {
    const id = c.req.param("id");
    const updated = await mutateDbState((state) => {
      const target = state.mediaAssets.find((m) => m.id === id);
      if (!target) return null;
      if (target.menuItemId) {
        for (const m of state.mediaAssets) {
          if (m.menuItemId === target.menuItemId) m.isPrimary = false;
        }
        const menu = state.menuItems.find((i) => i.id === target.menuItemId);
        if (menu) {
          menu.imageUrl = target.url;
          menu.updatedAt = new Date().toISOString();
        }
      }
      target.isPrimary = true;
      return target;
    });
    if (!updated) return c.json({ error: "Aset tidak ditemukan." }, 404);
    return c.json({ media: updated });
  }
);

app.delete("/admin/media/:id", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const id = c.req.param("id");
  const removed = await mutateDbState((state) => {
    const idx = state.mediaAssets.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    state.mediaAssets.splice(idx, 1);
    return true;
  });
  if (!removed) return c.json({ error: "Aset tidak ditemukan." }, 404);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// ADMIN: CAFE SETTINGS
// ---------------------------------------------------------------------------
const settingsSchema = z.object({
  name: z.string().trim().min(2),
  logoUrl: z.string().optional(),
  brandTagline: z.string().trim().min(2),
  description: z.string().trim().min(2),
  address: z.string().trim().min(2),
  phone: z.string().trim().min(2),
  whatsappNumber: z.string().trim().min(5),
  openingHours: z.string().trim().min(2),
  openHour: z.number().int().min(0).max(23),
  closeHour: z.number().int().min(0).max(23),
  isCafeOpen: z.boolean(),
  serviceInfo: z.string().trim().optional(),
  mapsUrl: z.string().trim().optional(),
  instagramUrl: z.string().trim().optional(),
  instagramHandle: z.string().trim().optional(),
  tiktokUrl: z.string().trim().optional(),
  tiktokHandle: z.string().trim().optional(),
  wifiName: z.string().trim().optional(),
  wifiPassword: z.string().trim().optional(),
});

app.get(
  "/admin/settings",
  requireRoles(["OWNER", "ADMIN", "STAFF"]),
  async (c) => {
    const state = await loadDbState();
    return c.json({ settings: state.cafeSettings });
  }
);

app.patch("/admin/settings", requireRoles(["OWNER", "ADMIN"]), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = settingsSchema.partial().safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data pengaturan cafe tidak valid." }, 400);
  }
  const updated = await mutateDbState((state) => {
    Object.assign(state.cafeSettings, parsed.data);
    state.cafeSettings.updatedAt = new Date().toISOString();
    return state.cafeSettings;
  });
  return c.json({ settings: updated });
});

// ---------------------------------------------------------------------------
// ADMIN: USER & RBAC ACCOUNT MANAGEMENT (OWNER ONLY)
// ---------------------------------------------------------------------------
const createUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["OWNER", "ADMIN", "STAFF"]),
  isActive: z.boolean().default(true),
});

app.get("/admin/users", requireRoles(["OWNER"]), async (c) => {
  const state = await loadDbState();
  const safeUsers = state.users.map(({ passwordHash: _ph, ...u }) => u);
  return c.json({ users: safeUsers });
});

app.post("/admin/users", requireRoles(["OWNER"]), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data akun tidak valid." }, 400);
  }
  const d = parsed.data;
  const now = new Date().toISOString();
  const res = await mutateDbState((state) => {
    if (state.users.some((u) => u.email.toLowerCase() === d.email.toLowerCase())) {
      return { error: "EMAIL_EXISTS" as const };
    }
    const newUser: AdminUserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: d.name,
      email: d.email.toLowerCase(),
      passwordHash: hashPassword(d.password),
      role: d.role,
      isActive: d.isActive,
      createdAt: now,
      updatedAt: now,
    };
    state.users.push(newUser);
    const { passwordHash: _ph, ...safe } = newUser;
    return { user: safe };
  });
  if ("error" in res) {
    return c.json({ error: "Email sudah terdaftar." }, 400);
  }
  return c.json(res, 201);
});

app.patch("/admin/users/:id", requireRoles(["OWNER"]), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const schema = z.object({
    name: z.string().trim().min(2).optional(),
    role: z.enum(["OWNER", "ADMIN", "STAFF"]).optional(),
    isActive: z.boolean().optional(),
    password: z.string().min(6).optional(),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Data pembaruan akun tidak valid." }, 400);
  }

  const updated = await mutateDbState((state) => {
    const user = state.users.find((u) => u.id === id);
    if (!user) return null;
    if (parsed.data.name) user.name = parsed.data.name;
    if (parsed.data.role) user.role = parsed.data.role;
    if (parsed.data.isActive !== undefined) user.isActive = parsed.data.isActive;
    if (parsed.data.password) {
      user.passwordHash = hashPassword(parsed.data.password);
    }
    user.updatedAt = new Date().toISOString();
    const { passwordHash: _ph, ...safe } = user;
    return safe;
  });

  if (!updated) return c.json({ error: "Akun tidak ditemukan." }, 404);
  return c.json({ user: updated });
});

app.delete("/admin/users/:id", requireRoles(["OWNER"]), async (c) => {
  const id = c.req.param("id");
  const currentUser = c.get("currentUser");
  if (currentUser.id === id) {
    return c.json({ error: "Tidak dapat menghapus akun yang sedang login." }, 400);
  }
  const removed = await mutateDbState((state) => {
    const idx = state.users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    state.users.splice(idx, 1);
    return true;
  });
  if (!removed) return c.json({ error: "Akun tidak ditemukan." }, 404);
  return c.json({ ok: true });
});
