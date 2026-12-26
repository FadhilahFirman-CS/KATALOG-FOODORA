import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CartProvider, useCart } from "./stores/cartStore";
import { StorefrontProvider, useStorefront } from "./stores/storefrontStore";
import { PublicLayout } from "./layouts/PublicLayout";
import { HeroCollage } from "./features/home/HeroCollage";
import { MenuCatalogSection } from "./features/menu/MenuCatalogSection";
import { EditorialSections } from "./features/home/EditorialSections";
import { MenuDetailModal } from "./components/food/MenuDetailModal";
import { CartDrawer } from "./components/cart/CartDrawer";
import { Toast } from "./components/feedback/Toast";
import { CinematicLoader } from "./components/feedback/CinematicLoader";
import {
  PuzzlePiece,
  type AssemblyPhase,
} from "./components/feedback/PuzzlePiece";
import { AdminDashboard } from "./features/admin/AdminDashboard";
import type { MenuItem, SortOption } from "./types/foodora";

function FoodoraPublicApp({
  onNavigate,
  assemblyPhase,
}: {
  onNavigate: (path: string) => void;
  assemblyPhase: AssemblyPhase;
}) {
  const { addItem } = useCart();
  const { categories } = useStorefront();
  const [selectedMenu, setSelectedMenu] = useState<MenuItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setActiveCategoryId("all");
    setOnlyAvailable(false);
    setSortBy("recommended");
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const handleQuickAdd = useCallback(
    (item: MenuItem) => {
      if (!item.isAvailable) return;
      const defaultVariant = item.variants?.options[0];
      addItem(item, 1, defaultVariant);
      showToast(`"${item.name}" ditambahkan ke pesanan`);
    },
    [addItem, showToast]
  );

  const handleModalAdd = useCallback(
    (item: MenuItem, quantity: number, variant?: string, notes?: string) => {
      addItem(item, quantity, variant, notes);
      showToast(`${quantity}x "${item.name}" masuk ke pesanan`);
    },
    [addItem, showToast]
  );

  const handleOrderCreated = useCallback(
    (orderCode: string) => {
      showToast(`Pesanan ${orderCode} tercatat & siap dikirim ke WhatsApp`);
    },
    [showToast]
  );

  return (
    <PublicLayout
      onShowToast={showToast}
      onNavigate={onNavigate}
      assemblyPhase={assemblyPhase}
      catalogFilter={{
        categories,
        activeCategoryId,
        onCategoryChange: setActiveCategoryId,
        searchQuery,
        onSearchChange: setSearchQuery,
        onlyAvailable,
        onOnlyAvailableChange: setOnlyAvailable,
        sortBy,
        onSortChange: setSortBy,
        onResetFilters: handleResetFilters,
      }}
    >
      <HeroCollage assemblyPhase={assemblyPhase} />

      <MenuCatalogSection
        categories={categories}
        activeCategoryId={activeCategoryId}
        onCategoryChange={setActiveCategoryId}
        searchQuery={searchQuery}
        onlyAvailable={onlyAvailable}
        sortBy={sortBy}
        onResetFilters={handleResetFilters}
        onSelectMenu={setSelectedMenu}
        onQuickAdd={handleQuickAdd}
        assemblyPhase={assemblyPhase}
      />

      <EditorialSections assemblyPhase={assemblyPhase} />

      <MenuDetailModal
        item={selectedMenu}
        onClose={() => setSelectedMenu(null)}
        onAddToCart={handleModalAdd}
      />
      <CartDrawer onOrderCreated={handleOrderCreated} />
      <Toast message={toastMessage} />
    </PublicLayout>
  );
}

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
      setPathname(path);
      window.scrollTo({ top: 0 });
    }
  }, []);

  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <StorefrontProvider>
      <CartProvider>
        <AppShell isAdminRoute={isAdminRoute} onNavigate={navigate} />
      </CartProvider>
    </StorefrontProvider>
  );
}

function AppShell({
  isAdminRoute,
  onNavigate,
}: {
  isAdminRoute: boolean;
  onNavigate: (path: string) => void;
}) {
  const {
    isInitialReady,
    isSlowLoading,
    loadProgress,
    loadStage,
    restaurant,
  } = useStorefront();
  const prefersReduced = useReducedMotion();
  const [assemblyPhase, setAssemblyPhase] = useState<AssemblyPhase>("loading");
  const hasCompletedAssemblyRef = useRef(false);

  useEffect(() => {
    if (!isInitialReady || hasCompletedAssemblyRef.current) return;

    if (prefersReduced) {
      hasCompletedAssemblyRef.current = true;
      setAssemblyPhase("complete");
      return;
    }

    setAssemblyPhase("assembling");
    const finalizeTimer = window.setTimeout(() => {
      setAssemblyPhase("finalizing");
    }, 2400);
    const completeTimer = window.setTimeout(() => {
      hasCompletedAssemblyRef.current = true;
      setAssemblyPhase("complete");
    }, 3100);

    return () => {
      window.clearTimeout(finalizeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [isInitialReady, prefersReduced]);

  return (
    <>
      <CinematicLoader
        visible={!isInitialReady}
        progress={loadProgress}
        stage={loadStage}
        isSlowLoading={isSlowLoading}
        restaurantName={restaurant.name}
      />

      {isInitialReady && (
        <div>
          {isAdminRoute ? (
            <PuzzlePiece
              phase={assemblyPhase}
              slot="center"
              fromY={28}
              fromRotate={-0.6}
              delay={0.12}
            >
              <AdminDashboard onNavigateSite={() => onNavigate("/")} />
            </PuzzlePiece>
          ) : (
            <FoodoraPublicApp
              onNavigate={onNavigate}
              assemblyPhase={assemblyPhase}
            />
          )}
        </div>
      )}
    </>
  );
}

export default App;
