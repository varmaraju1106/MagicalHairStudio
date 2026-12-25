"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  HOME_SERVICE_FEE,
  formatINR,
  type CatalogItem,
  type StudioCategory,
  type StudioNotification,
} from "@/data/studioData";
import { authApi, cartApi, notificationsApi, type AuthUser } from "@/lib/api";

export type ServiceMode = "store" | "home";
export type StudioTheme = "light" | "dark";

export interface NavbarSettings {
  blurPx: number;
  tintOpacity: number;
  textColor: string; // "auto" or hex like "#FFFFFF"
}

export const DEFAULT_NAV_SETTINGS: NavbarSettings = {
  blurPx: 28,
  tintOpacity: 0,
  textColor: "auto",
};

export interface CartBookingOptions {
  serviceMode?: ServiceMode;
  bookingDate?: string;
  bookingTime?: string;
  stylist?: string;
  homeAddress?: string;
  quantity?: number;
}

export interface CartItem extends CatalogItem {
  cartKey: string;
  quantity: number;
  serviceMode: ServiceMode;
  homeServiceFee: number;
  bookingDate?: string;
  bookingTime?: string;
  stylist?: string;
  homeAddress?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface StudioContextValue {
  theme: StudioTheme;
  toggleTheme: () => void;
  setTheme: (theme: StudioTheme) => void;
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAuthReady: boolean;
  setAuthSession: (token: string, user: AuthUser) => void;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
  navSettings: NavbarSettings;
  updateNavSettings: (partial: Partial<NavbarSettings>) => void;
  resetNavSettings: () => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: CatalogItem, options?: CartBookingOptions) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  isInCart: (productId: string) => boolean;
  getCartQty: (productId: string) => number;
  toggleItemServiceMode: (cartKey: string) => void;
  checkout: () => void;
  completeCheckout: (meta: {
    customerName: string;
    total: number;
    itemCount: number;
    paymentLabel: string;
    hasHomeService: boolean;
    orderRef?: string;
  }) => string;
  notifications: StudioNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  activeCategory: StudioCategory;
  setActiveCategory: (category: StudioCategory) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<StudioTheme>("light");
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [navSettings, setNavSettings] = useState<NavbarSettings>(DEFAULT_NAV_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notifications, setNotifications] = useState<StudioNotification[]>([]);
  const [activeCategory, setActiveCategory] = useState<StudioCategory>("all");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Hydrate saved theme & cart cleanly on client (using rAF to avoid sync setState-in-effect lint)
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem("mhs-theme");
      const initial: StudioTheme =
        saved === "dark" || saved === "light"
          ? saved
          : document.documentElement.classList.contains("dark")
          ? "dark"
          : "light";
      setThemeState(initial);
      document.documentElement.classList.toggle("dark", initial === "dark");
      document.documentElement.dataset.theme = initial;

      try {
        const rawCart = window.localStorage.getItem("mhs-cart");
        if (rawCart) {
          const parsed = JSON.parse(rawCart) as CartItem[];
          if (Array.isArray(parsed)) setCart(parsed);
        }
      } catch {
        // Ignore invalid persisted cart JSON
      }

      try {
        const rawNav = window.localStorage.getItem("mhs-nav-settings");
        if (rawNav) {
          const parsed = JSON.parse(rawNav) as Partial<NavbarSettings>;
          setNavSettings({
            blurPx:
              typeof parsed.blurPx === "number"
                ? Math.min(48, Math.max(0, parsed.blurPx))
                : DEFAULT_NAV_SETTINGS.blurPx,
            tintOpacity:
              typeof parsed.tintOpacity === "number"
                ? Math.min(50, Math.max(0, parsed.tintOpacity))
                : DEFAULT_NAV_SETTINGS.tintOpacity,
            textColor:
              typeof parsed.textColor === "string" && parsed.textColor.length > 0
                ? parsed.textColor
                : DEFAULT_NAV_SETTINGS.textColor,
          });
        }
      } catch {
        // Ignore invalid persisted navbar settings
      }

      try {
        const savedToken = window.localStorage.getItem("mhs-token");
        const savedUser = window.localStorage.getItem("mhs-user");
        if (savedToken) {
          setToken(savedToken);
          if (savedUser) {
            setUserState(JSON.parse(savedUser) as AuthUser);
          }
          // Silently refresh profile & live notifications from MySQL backend if running
          authApi
            .me(savedToken)
            .then((res) => {
              if (res.user) {
                setUserState(res.user);
                window.localStorage.setItem("mhs-user", JSON.stringify(res.user));
              }
            })
            .catch(() => {
              // Keep cached user when backend is temporarily offline
            });
          notificationsApi
            .list(savedToken)
            .then((res) => {
              if (Array.isArray(res.notifications)) {
                setNotifications(res.notifications);
              }
            })
            .catch(() => {
              // No static fallback — stays empty when offline
            });
        }
      } catch {
        // Ignore invalid auth storage
      } finally {
        setIsAuthReady(true);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Persist custom navbar blur / tint / text color & sync globally to all glass buttons/surfaces
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--glass-blur", `${navSettings.blurPx}px`);
    root.style.setProperty("--glass-tint", (navSettings.tintOpacity / 100).toFixed(2));
    if (navSettings.textColor !== "auto") {
      root.style.setProperty("--nav-text-color", navSettings.textColor);
    } else {
      root.style.removeProperty("--nav-text-color");
    }
    try {
      window.localStorage.setItem("mhs-nav-settings", JSON.stringify(navSettings));
    } catch {
      // Ignore storage quota errors
    }
  }, [navSettings]);

  const updateNavSettings = useCallback((partial: Partial<NavbarSettings>) => {
    setNavSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetNavSettings = useCallback(() => {
    setNavSettings(DEFAULT_NAV_SETTINGS);
  }, []);

  // Persist cart updates across page navigation & reloads
  useEffect(() => {
    try {
      window.localStorage.setItem("mhs-cart", JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Hydrate pending cart items dynamically from MySQL whenever user has a valid JWT token
  useEffect(() => {
    if (!token) return;
    let active = true;
    cartApi
      .list(token)
      .then((res) => {
        if (!active || !Array.isArray(res.items) || res.items.length === 0) return;
        const dbItems: CartItem[] = res.items.map((row) => ({
          id: row.product_id,
          name: row.name,
          category: "cutting",
          categoryLabel: row.category_label || "Studio",
          description: "",
          longDescription: "",
          price: Number(row.price),
          durationOrSize: "",
          image: row.image,
          gallery: [row.image],
          rating: 4.9,
          reviewsCount: 0,
          highlights: [],
          included: [],
          careNote: "",
          stylists: [],
          faqs: [],
          cartKey: `${row.product_id}::${row.service_mode}::${row.booking_date ?? ""}::${row.booking_time ?? ""}`,
          quantity: Number(row.quantity) || 1,
          serviceMode: row.service_mode,
          homeServiceFee: row.service_mode === "home" ? HOME_SERVICE_FEE : 0,
          bookingDate: row.booking_date ?? undefined,
          bookingTime: row.booking_time ?? undefined,
          stylist: row.stylist ?? undefined,
        }));
        setCart((prev) => {
          const merged = new Map<string, CartItem>();
          for (const it of dbItems) merged.set(it.cartKey, it);
          for (const it of prev) merged.set(it.cartKey, it);
          return Array.from(merged.values());
        });
      })
      .catch(() => {
        // Keep local cart when backend is offline
      });
    return () => {
      active = false;
    };
  }, [token]);

  const setTheme = useCallback((next: StudioTheme) => {
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("mhs-theme", next);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const pushNotification = useCallback(
    (notif: Omit<StudioNotification, "id" | "time" | "unread">) => {
      setNotifications((prev) => [
        {
          ...notif,
          id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          time: "Just now",
          unread: true,
        },
        ...prev.slice(0, 7),
      ]);
    },
    []
  );

  const addToCart = useCallback(
    (item: CatalogItem, options?: CartBookingOptions) => {
      const serviceMode: ServiceMode = options?.serviceMode ?? "store";
      const homeServiceFee = serviceMode === "home" ? HOME_SERVICE_FEE : 0;
      const qty = Math.max(1, options?.quantity ?? 1);
      const bookingDate = options?.bookingDate;
      const bookingTime = options?.bookingTime;
      const stylist = options?.stylist;
      const homeAddress = options?.homeAddress;
      const cartKey = `${item.id}::${serviceMode}::${bookingDate ?? ""}::${bookingTime ?? ""}`;

      setCart((prev) => {
        const existing = prev.find((entry) => entry.cartKey === cartKey);
        if (existing) {
          return prev.map((entry) =>
            entry.cartKey === cartKey
              ? { ...entry, quantity: entry.quantity + qty }
              : entry
          );
        }
        return [
          ...prev,
          {
            ...item,
            cartKey,
            quantity: qty,
            serviceMode,
            homeServiceFee,
            bookingDate,
            bookingTime,
            stylist,
            homeAddress,
          },
        ];
      });

      const unitTotal = item.price + homeServiceFee;
      if (token) {
        cartApi
          .syncItem(token, {
            productId: item.id,
            quantity: qty,
            serviceMode,
            bookingDate,
            bookingTime,
            stylist,
          })
          .catch(() => {
            // Silently ignore if backend is offline
          });
      }
      const modeText =
        serviceMode === "home"
          ? ` · Home Service (+${formatINR(HOME_SERVICE_FEE)})`
          : bookingTime
          ? ` · Store ${bookingTime}`
          : "";
      pushToast("Added to Bag", `${item.name} — ${formatINR(unitTotal)}${modeText}`);
      pushNotification({
        title: serviceMode === "home" ? "Home Service Reserved" : "Added to Shopping Bag",
        message: `${item.name}${bookingDate && bookingTime ? ` (${bookingDate}, ${bookingTime})` : ""} has been added to your bag.`,
        tag: "Order",
      });
    },
    [pushNotification, pushToast, token]
  );

  const updateQuantity = useCallback(
    (cartKey: string, delta: number) => {
      setCart((prev) => {
        const target = prev.find((e) => e.cartKey === cartKey);
        const nextList = prev
          .map((entry) =>
            entry.cartKey === cartKey
              ? { ...entry, quantity: entry.quantity + delta }
              : entry
          )
          .filter((entry) => entry.quantity > 0);
        if (token && target) {
          const nextQty = target.quantity + delta;
          if (nextQty <= 0) {
            cartApi.remove(token, target.id).catch(() => {});
          } else {
            cartApi
              .syncItem(token, {
                productId: target.id,
                quantity: nextQty,
                serviceMode: target.serviceMode,
                bookingDate: target.bookingDate,
                bookingTime: target.bookingTime,
                stylist: target.stylist,
              })
              .catch(() => {});
          }
        }
        return nextList;
      });
    },
    [token]
  );

  const removeFromCart = useCallback(
    (cartKey: string) => {
      setCart((prev) => {
        const target = prev.find((e) => e.cartKey === cartKey);
        if (token && target) {
          cartApi.remove(token, target.id).catch(() => {});
        }
        return prev.filter((entry) => entry.cartKey !== cartKey);
      });
    },
    [token]
  );

  const getCartQty = useCallback(
    (productId: string) =>
      cart
        .filter((entry) => entry.id === productId)
        .reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const isInCart = useCallback(
    (productId: string) => cart.some((entry) => entry.id === productId),
    [cart]
  );

  const toggleItemServiceMode = useCallback((cartKey: string) => {
    setCart((prev) =>
      prev.map((entry) => {
        if (entry.cartKey !== cartKey) return entry;
        const nextMode: ServiceMode = entry.serviceMode === "home" ? "store" : "home";
        return {
          ...entry,
          serviceMode: nextMode,
          homeServiceFee: nextMode === "home" ? HOME_SERVICE_FEE : 0,
        };
      })
    );
  }, []);

  const setAuthSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUserState(nextUser);
    try {
      window.localStorage.setItem("mhs-token", nextToken);
      window.localStorage.setItem("mhs-user", JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setUser = useCallback((nextUser: AuthUser | null) => {
    setUserState(nextUser);
    try {
      if (nextUser) window.localStorage.setItem("mhs-user", JSON.stringify(nextUser));
      else window.localStorage.removeItem("mhs-user");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUserState(null);
    try {
      window.localStorage.removeItem("mhs-token");
      window.localStorage.removeItem("mhs-user");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const completeCheckout = useCallback(
    (meta: {
      customerName: string;
      total: number;
      itemCount: number;
      paymentLabel: string;
      hasHomeService: boolean;
      orderRef?: string;
    }) => {
      const refId = meta.orderRef || `MHS-${Math.floor(100000 + Math.random() * 900000)}`;
      setCart([]);
      setIsCartOpen(false);
      if (token) {
        cartApi.clear(token).catch(() => {});
      }
      pushToast(
        "Order Confirmed",
        `${refId} · ${formatINR(meta.total)} (${meta.paymentLabel})`
      );
      pushNotification({
        title: `Booking Confirmed · ${refId}`,
        message: `${meta.customerName}, your ${meta.itemCount} item${meta.itemCount === 1 ? "" : "s"}${
          meta.hasHomeService ? " (with Home Service)" : ""
        } totaling ${formatINR(meta.total)} is confirmed.`,
        tag: "Order",
      });
      return refId;
    },
    [pushNotification, pushToast, token]
  );

  const checkout = useCallback(() => {
    if (cart.length === 0) return;
    const total = cart.reduce(
      (sum, item) => sum + (item.price + item.homeServiceFee) * item.quantity,
      0
    );
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    setCart([]);
    setIsCartOpen(false);
    pushToast(
      "Booking Request Received",
      `${count} item${count === 1 ? "" : "s"} · ${formatINR(total)}`
    );
    pushNotification({
      title: "Order & Slot Confirmed",
      message: `Your Magical Hair Studio bag (${count} item${count === 1 ? "" : "s"}, ${formatINR(total)}) is confirmed.`,
      tag: "Order",
    });
  }, [cart, pushNotification, pushToast]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    if (token) {
      notificationsApi.markAllRead(token).catch(() => {
        // Ignore offline errors
      });
    }
  }, [token]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + (item.price + item.homeServiceFee) * item.quantity,
        0
      ),
    [cart]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const value = useMemo<StudioContextValue>(
    () => ({
      theme,
      toggleTheme,
      setTheme,
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isAuthReady,
      setAuthSession,
      setUser,
      logout,
      navSettings,
      updateNavSettings,
      resetNavSettings,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      isInCart,
      getCartQty,
      toggleItemServiceMode,
      checkout,
      completeCheckout,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      markNotificationRead,
      activeCategory,
      setActiveCategory,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      theme,
      toggleTheme,
      setTheme,
      user,
      token,
      isAuthReady,
      setAuthSession,
      setUser,
      logout,
      navSettings,
      updateNavSettings,
      resetNavSettings,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      isInCart,
      getCartQty,
      toggleItemServiceMode,
      checkout,
      completeCheckout,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      markNotificationRead,
      activeCategory,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside a StudioProvider");
  }
  return ctx;
}
