import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Boxes,
  Coffee,
  ExternalLink,
  FolderKanban,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import { Toast } from "../../components/feedback/Toast";
import { useStorefront } from "../../stores/storefrontStore";
import { AdminCategoryManager } from "./AdminCategoryManager";
import { AdminLogin } from "./AdminLogin";
import { AdminMediaManager } from "./AdminMediaManager";
import { AdminMenuManager } from "./AdminMenuManager";
import { AdminOrderManager } from "./AdminOrderManager";
import { AdminOverview } from "./AdminOverview";
import { AdminPromoManager } from "./AdminPromoManager";
import { AdminSettingsManager } from "./AdminSettingsManager";
import { AdminStockManager } from "./AdminStockManager";
import { AdminUsersManager } from "./AdminUsersManager";
import type {
  AdminCategory,
  AdminMenuItem,
  AdminOrder,
  AdminPromotion,
  AdminUser,
  CafeSettings,
  MediaAsset,
  OverviewResponse,
  StockLog,
} from "./types";

interface AdminDashboardProps {
  onNavigateSite: () => void;
}

type AdminTabId =
  | "overview"
  | "menus"
  | "categories"
  | "stock"
  | "promos"
  | "orders"
  | "media"
  | "reports"
  | "settings"
  | "users";

export function AdminDashboard({ onNavigateSite }: AdminDashboardProps) {
  const { refreshStorefront } = useStorefront();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [menus, setMenus] = useState<AdminMenuItem[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [stockLogs, setStockLogs] = useState<StockLog[]>([]);
  const [promotions, setPromotions] = useState<AdminPromotion[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [settings, setSettings] = useState<CafeSettings | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const loadAllAdminData = useCallback(
    async (currentUser: AdminUser) => {
      const [ovRes, mRes, cRes, sRes, pRes, oRes, medRes, setRes] =
        await Promise.all([
          fetch("/api/admin/overview"),
          fetch("/api/admin/menus"),
          fetch("/api/admin/categories"),
          fetch("/api/admin/stock-logs"),
          fetch("/api/admin/promotions"),
          fetch("/api/admin/orders"),
          fetch("/api/admin/media"),
          fetch("/api/admin/settings"),
        ]);

      if (ovRes.ok) setOverview((await ovRes.json()) as OverviewResponse);
      if (mRes.ok) {
        const md = (await mRes.json()) as { menus: AdminMenuItem[] };
        setMenus(md.menus);
      }
      if (cRes.ok) {
        const cd = (await cRes.json()) as { categories: AdminCategory[] };
        setCategories(cd.categories);
      }
      if (sRes.ok) {
        const sd = (await sRes.json()) as { logs: StockLog[] };
        setStockLogs(sd.logs);
      }
      if (pRes.ok) {
        const pd = (await pRes.json()) as { promotions: AdminPromotion[] };
        setPromotions(pd.promotions);
      }
      if (oRes.ok) {
        const od = (await oRes.json()) as { orders: AdminOrder[] };
        setOrders(od.orders);
      }
      if (medRes.ok) {
        const md = (await medRes.json()) as { media: MediaAsset[] };
        setMedia(md.media);
      }
      if (setRes.ok) {
        const st = (await setRes.json()) as { settings: CafeSettings };
        setSettings(st.settings);
      }
      if (currentUser.role === "OWNER") {
        const uRes = await fetch("/api/admin/users");
        if (uRes.ok) {
          const ud = (await uRes.json()) as { users: AdminUser[] };
          setUsers(ud.users);
        }
      }
      await refreshStorefront();
    },
    [refreshStorefront]
  );

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = (await res.json()) as { user: AdminUser };
          setUser(data.user);
          await loadAllAdminData(data.user);
        }
      } finally {
        setAuthChecked(true);
      }
    };
    void checkAuth();
  }, [loadAllAdminData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5E9D8] text-sm font-semibold text-[#49352C]">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          void loadAllAdminData(loggedInUser);
        }}
        onBackToSite={onNavigateSite}
      />
    );
  }

  const canEditCatalog = user.role === "OWNER" || user.role === "ADMIN";

  const navItems: {
    id: AdminTabId;
    label: string;
    icon: typeof LayoutDashboard;
    ownerOnly?: boolean;
  }[] = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "menus", label: "Manajemen Menu", icon: Coffee },
    { id: "categories", label: "Kategori Menu", icon: FolderKanban },
    { id: "stock", label: "Stok & Ketersediaan", icon: Boxes },
    { id: "promos", label: "Diskon & Promosi", icon: Tag },
    { id: "orders", label: "Manajemen Pesanan", icon: ShoppingBag },
    { id: "media", label: "Galeri Produk", icon: Image },
    { id: "reports", label: "Laporan Penjualan", icon: BarChart3 },
    { id: "settings", label: "Pengaturan Cafe", icon: Settings },
    { id: "users", label: "Manajemen Akun", icon: Users, ownerOnly: true },
  ];

  const visibleNav = navItems.filter(
    (item) => !item.ownerOnly || user.role === "OWNER"
  );

  const handleRefresh = async () => {
    await loadAllAdminData(user);
  };

  return (
    <div className="flex min-h-screen bg-[#F5E9D8] text-[#49352C]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#49352C]/10 bg-[#FFFDF9] p-4 lg:flex">
        <div>
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#49352C] text-sm font-extrabold text-[#FFFDF9]">
              FD
            </div>
            <div>
              <p className="font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#49352C]">
                FOODORA
              </p>
              <p className="text-[11px] font-semibold text-[#D97843]">
                Admin · {user.role}
              </p>
            </div>
          </div>

          <nav className="mt-5 space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#49352C] text-[#FFFDF9]"
                      : "text-[#49352C] hover:bg-[#FAF4EB]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#49352C]/10 pt-3">
          <button
            type="button"
            onClick={() => {
              void refreshStorefront();
              onNavigateSite();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3 py-2.5 text-xs font-bold text-[#49352C] hover:bg-[#F5E9D8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Lihat Website Publik
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DDA69A]/30 px-3 py-2.5 text-xs font-bold text-[#7B2D20] hover:bg-[#DDA69A]/50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-[#49352C]/45 lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 flex-col justify-between bg-[#FFFDF9] p-5 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#49352C]/10 pb-3">
                <span className="font-['Plus_Jakarta_Sans'] text-base font-extrabold">
                  FOODORA Admin
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF4EB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {visibleNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={`mob-${item.id}`}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold ${
                        activeTab === item.id
                          ? "bg-[#49352C] text-[#FFFDF9]"
                          : "text-[#49352C]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-2 border-t border-[#49352C]/10 pt-3">
              <button
                type="button"
                onClick={onNavigateSite}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FAF4EB] px-3 py-2.5 text-xs font-bold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Website Publik
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DDA69A]/30 px-3 py-2.5 text-xs font-bold text-[#7B2D20]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#49352C]/10 bg-[#FFFDF9]/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#49352C] sm:text-lg">
                {visibleNav.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-[#766056]">
                Masuk sebagai {user.name} ({user.role})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#49352C]/15 bg-[#FAF4EB] px-3 text-xs font-bold text-[#49352C] hover:bg-[#F5E9D8]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sinkronkan</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {activeTab === "overview" && (
            <AdminOverview
              data={overview}
              mode="overview"
              onNavigateTab={(t) => setActiveTab(t as AdminTabId)}
            />
          )}
          {activeTab === "reports" && (
            <AdminOverview
              data={overview}
              mode="reports"
              onNavigateTab={(t) => setActiveTab(t as AdminTabId)}
            />
          )}
          {activeTab === "menus" && (
            <AdminMenuManager
              menus={menus}
              categories={categories}
              canEdit={canEditCatalog}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "categories" && (
            <AdminCategoryManager
              categories={categories}
              canEdit={canEditCatalog}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "stock" && (
            <AdminStockManager
              menus={menus}
              stockLogs={stockLogs}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "promos" && (
            <AdminPromoManager
              promotions={promotions}
              categories={categories}
              menus={menus}
              canEdit={canEditCatalog}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "orders" && (
            <AdminOrderManager
              orders={orders}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "media" && (
            <AdminMediaManager
              media={media}
              menus={menus}
              canEdit={canEditCatalog}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "settings" && (
            <AdminSettingsManager
              settings={settings}
              canEdit={canEditCatalog}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
          {activeTab === "users" && user.role === "OWNER" && (
            <AdminUsersManager
              users={users}
              currentUserId={user.id}
              onRefresh={handleRefresh}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <Toast message={toastMsg} />
    </div>
  );
}
