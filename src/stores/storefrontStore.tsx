import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  CATEGORIES as FALLBACK_CATEGORIES,
  MENU_ITEMS as FALLBACK_MENUS,
  PROMOTIONS as FALLBACK_PROMOS,
  RESTAURANT_INFO as FALLBACK_RESTAURANT,
} from "../data/mockRestaurant";
import type {
  Category,
  MenuItem,
  Promotion,
  RestaurantInfo,
} from "../types/foodora";

export type LoadStage = "connecting" | "hydrating" | "ready" | "fallback";

interface StorefrontContextValue {
  restaurant: RestaurantInfo;
  categories: Category[];
  menuItems: MenuItem[];
  promotions: Promotion[];
  isLoading: boolean;
  isInitialReady: boolean;
  isSlowLoading: boolean;
  loadStage: LoadStage;
  loadProgress: number;
  refreshStorefront: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

const API_TIMEOUT_MS = 9500;
const SLOW_LOADING_MS = 8000;
const MIN_CINEMATIC_MS = 1800;

export function StorefrontProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [restaurant, setRestaurant] =
    useState<RestaurantInfo>(FALLBACK_RESTAURANT);
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(FALLBACK_MENUS);
  const [promotions, setPromotions] = useState<Promotion[]>(FALLBACK_PROMOS);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialReady, setIsInitialReady] = useState(false);
  const [isSlowLoading, setIsSlowLoading] = useState(false);
  const [loadStage, setLoadStage] = useState<LoadStage>("connecting");
  const [loadProgress, setLoadProgress] = useState(0.22);
  const initialMountTimeRef = useRef<number>(Date.now());
  const hasCompletedInitialRef = useRef(false);

  const refreshStorefront = useCallback(async () => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);
    const slowTimerId = window.setTimeout(() => {
      if (!hasCompletedInitialRef.current) setIsSlowLoading(true);
    }, SLOW_LOADING_MS);
    let nextStage: LoadStage = "ready";

    try {
      if (!hasCompletedInitialRef.current) {
        setLoadStage("connecting");
        setLoadProgress(0.38);
      }

      const res = await fetch("/api/public/storefront", {
        cache: "no-store",
        signal: controller.signal,
      });

      if (!res.ok) {
        nextStage = "fallback";
      } else {
        if (!hasCompletedInitialRef.current) {
          setLoadStage("hydrating");
          setLoadProgress(0.76);
        }
        const data = (await res.json()) as {
          restaurant?: RestaurantInfo;
          categories?: Category[];
          menuItems?: MenuItem[];
          promotions?: Promotion[];
        };
        if (data.restaurant) setRestaurant(data.restaurant);
        if (data.categories) setCategories(data.categories);
        if (data.menuItems) setMenuItems(data.menuItems);
        if (data.promotions) setPromotions(data.promotions);
      }
    } catch {
      // Keep fallback data if API server is offline or timed out
      nextStage = "fallback";
    } finally {
      window.clearTimeout(timeoutId);
      window.clearTimeout(slowTimerId);
      setIsLoading(false);
      setIsSlowLoading(false);

      if (!hasCompletedInitialRef.current) {
        try {
          if (document.fonts?.ready) {
            await Promise.race([
              document.fonts.ready,
              new Promise((resolve) => window.setTimeout(resolve, 400)),
            ]);
          }
        } catch {
          // Ignore font readiness errors
        }

        const elapsed = Date.now() - initialMountTimeRef.current;
        const remaining = Math.max(0, MIN_CINEMATIC_MS - elapsed);
        if (remaining > 0) {
          await new Promise((resolve) => window.setTimeout(resolve, remaining));
        }

        hasCompletedInitialRef.current = true;
        setLoadStage(nextStage);
        setLoadProgress(1);
        window.setTimeout(() => {
          setIsInitialReady(true);
        }, 260);
      }
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
    const interval = window.setInterval(() => {
      void refreshStorefront();
    }, 10000);
    const onFocus = () => {
      void refreshStorefront();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshStorefront]);

  return (
    <StorefrontContext.Provider
      value={{
        restaurant,
        categories,
        menuItems,
        promotions,
        isLoading,
        isInitialReady,
        isSlowLoading,
        loadStage,
        loadProgress,
        refreshStorefront,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used inside StorefrontProvider");
  }
  return ctx;
}
