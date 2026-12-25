"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  NAV_ITEMS,
  type MegaCategory,
  type StudioCategory,
  type SubCategoryLink,
} from "@/data/studioData";
import { catalogApi } from "@/lib/api";
import { useStudio } from "@/context/StudioContext";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { NavbarSettingsMenu } from "./NavbarSettingsMenu";
import { AnimatedEmptyState } from "./AnimatedEmptyState";
import { triggerFlyToCart } from "./FlyToCart";

function CategoryMiniIcon({ id }: { id: MegaCategory["id"] }) {
  switch (id) {
    case "cutting":
      return (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="6" r="2.6" />
          <circle cx="6" cy="18" r="2.6" />
          <line x1="8" y1="7.8" x2="20" y2="19" />
          <line x1="8" y1="16.2" x2="20" y2="5" />
        </svg>
      );
    case "solutions":
      return (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3s6 6.8 6 11a6 6 0 0 1-12 0c0-4.2 6-11 6-11z" />
          <path d="M10 15a2.5 2.5 0 0 0 3 2" />
        </svg>
      );
    case "wigs":
      return (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c-4.5 0-7 3-7 8 0 3.5-1.5 6-2 9h4c.8-2.5 1-6 1-8 0-2.5 1.8-4 4-4s4 1.5 4 4c0 2 .2 5.5 1 8h4c-.5-3-2-5.5-2-9 0-5-2.5-8-7-8z" />
        </svg>
      );
    case "color":
      return (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8L5.4 9.6l4.8-1.8L12 3z" />
          <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
        </svg>
      );
  }
}

export function Header() {
  const {
    theme,
    user,
    isAuthenticated,
    navSettings,
    cartCount,
    setIsCartOpen,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationRead,
    setActiveCategory,
    addToCart,
    getCartQty,
  } = useStudio();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isOverHero, setIsOverHero] = useState(false);
  const [megaCategories, setMegaCategories] = useState<MegaCategory[]>([]);
  const [megaLoading, setMegaLoading] = useState(true);
  const [megaError, setMegaError] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [activeMegaId, setActiveMegaId] = useState<string>("");
  const [hoveredSub, setHoveredSub] = useState<SubCategoryLink | null>(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileDrillCatId, setMobileDrillCatId] = useState<string | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const closeMegaTimer = useRef<number | null>(null);

  const loadMegaMenu = useCallback(() => {
    setMegaLoading(true);
    setMegaError(false);
    catalogApi
      .getMegaMenu()
      .then((res) => {
        if (Array.isArray(res.categories)) {
          setMegaCategories(res.categories);
          setActiveMegaId((prev) =>
            res.categories.some((c) => c.id === prev)
              ? prev
              : res.categories[0]?.id || ""
          );
        } else {
          setMegaCategories([]);
        }
      })
      .catch(() => {
        setMegaCategories([]);
        setMegaError(true);
      })
      .finally(() => {
        setMegaLoading(false);
      });
  }, []);

  // Strictly dynamic Shop by Category mega-menu from MySQL backend (zero static fallback)
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      loadMegaMenu();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [loadMegaMenu]);

  const activeMega =
    megaCategories.find((c) => c.id === activeMegaId) ?? megaCategories[0] ?? null;
  const mobileDrillCat =
    megaCategories.find((c) => c.id === mobileDrillCatId) ?? null;

  // Right spotlight card dynamically reflects whichever sub-category the user hovers
  const spotlight = hoveredSub
    ? {
      badge: hoveredSub.badge ?? "Preview",
      title: hoveredSub.label,
      subtitle: hoveredSub.description,
      price: hoveredSub.price,
      image: hoveredSub.image,
      itemId: hoveredSub.featuredItemId,
    }
    : activeMega
    ? {
      badge: "Featured Pick",
      title: activeMega.featuredTitle,
      subtitle: activeMega.featuredSubtitle,
      price: activeMega.featuredPrice,
      image: activeMega.image,
      itemId: activeMega.featuredItemId,
    }
    : null;
  const isWideBanner = spotlight?.image?.includes("/banner-") ?? false;

  const clearCloseTimer = () => {
    if (closeMegaTimer.current) {
      window.clearTimeout(closeMegaTimer.current);
      closeMegaTimer.current = null;
    }
  };

  const openMegaMenu = () => {
    clearCloseTimer();
    setIsNotifOpen(false);
    setIsMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    clearCloseTimer();
    closeMegaTimer.current = window.setTimeout(() => {
      setIsMegaOpen(false);
      setHoveredSub(null);
    }, 180);
  };

  // Detect scroll: normal ivory header at top -> blurred capsule when scrolled
  // Also detect when floating over the dark #home hero banner so navbar text turns crisp white automatically
  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 18;
      setIsScrolled(scrolled);
      const heroEl = document.getElementById("home");
      if (scrolled && heroEl) {
        const rect = heroEl.getBoundingClientRect();
        setIsOverHero(rect.bottom > 74);
      } else {
        setIsOverHero(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Close menus on outside click or Escape key
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsMegaOpen(false);
        setIsNotifOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMegaOpen(false);
        setIsNotifOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Listen to Mobile Bottom Liquid Glass Dock triggers
  useEffect(() => {
    const handleOpenCats = () => {
      setIsNotifOpen(false);
      setIsMobileMenuOpen(true);
      setMobileDrillCatId(null);
    };
    const handleOpenAlerts = () => {
      setIsMobileMenuOpen(false);
      setIsMegaOpen(false);
      setIsNotifOpen((prev) => !prev);
    };
    window.addEventListener("mhs:open-categories", handleOpenCats);
    window.addEventListener("mhs:open-notifications", handleOpenAlerts);
    return () => {
      window.removeEventListener("mhs:open-categories", handleOpenCats);
      window.removeEventListener("mhs:open-notifications", handleOpenAlerts);
    };
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleSelectCategory = useCallback(
    (category?: StudioCategory) => {
      if (category) setActiveCategory(category);
      setIsMegaOpen(false);
      setIsMobileMenuOpen(false);
      setMobileDrillCatId(null);
    },
    [setActiveCategory]
  );

  const handleFeaturedAdd = async (itemId: string, sourceEl: HTMLElement | null, imageUrl?: string) => {
    triggerFlyToCart(sourceEl, imageUrl);
    setIsMegaOpen(false);
    if (!itemId) return;
    try {
      const res = await catalogApi.getProductById(itemId);
      if (res.product) addToCart(res.product);
    } catch {
      // Ignore if backend unavailable
    }
  };

  // Auto-white text over dark hero banner when scrolled; custom text color overrides everything
  const customTextColor =
    navSettings.textColor !== "auto" ? navSettings.textColor : undefined;
  const effectiveNavTextColor =
    customTextColor ?? (isOverHero ? "#FAF8F5" : undefined);
  const scrolledTintBg =
    navSettings.tintOpacity > 0
      ? theme === "dark"
        ? `rgba(14, 12, 11, ${(navSettings.tintOpacity / 100).toFixed(2)})`
        : `rgba(255, 253, 249, ${(navSettings.tintOpacity / 100).toFixed(2)})`
      : "transparent";

  return (
    <header
      ref={headerRef}
      style={
        effectiveNavTextColor
          ? ({ "--nav-text-color": effectiveNavTextColor } as React.CSSProperties)
          : undefined
      }
      className={`sticky top-0 z-40 w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isScrolled ? "pt-2.5 sm:pt-3 px-3 sm:px-5 lg:px-8" : "pt-0 px-0"
        }`}
    >
      {/* Top state: Normal full-width ivory bar | Scrolled state: User-customizable pure blur capsule */}
      <div
        className={`relative mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isScrolled
          ? "max-w-7xl rounded-full liquid-glass-nav"
          : "max-w-full rounded-none bg-ivory border-b border-sand"
          }`}
        style={
          isScrolled
            ? {
                backdropFilter: `blur(${navSettings.blurPx}px) saturate(150%)`,
                WebkitBackdropFilter: `blur(${navSettings.blurPx}px) saturate(150%)`,
                backgroundColor: scrolledTintBg,
                color: effectiveNavTextColor,
              }
            : effectiveNavTextColor
            ? { color: effectiveNavTextColor }
            : undefined
        }
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 transition-all duration-500 ${isScrolled
            ? "h-14 sm:h-15 px-3 sm:px-4 lg:px-5"
            : "h-16 sm:h-18 px-3 sm:px-5 lg:px-7"
            }`}
        >
          {/* Left: Brand Logo */}
          <BrandLogo compact={false} onDarkBanner={isOverHero && !customTextColor} />

          {/* Center: Desktop Navigation with Professional "Shop by Category" Mega-Dropdown */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-3.5 xl:gap-6 shrink-0"
          >
            {/* Normal link: Home */}
            <Link
              href="/#home"
              style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
              className={`relative whitespace-nowrap text-[11px] xl:text-[11.5px] uppercase tracking-[0.12em] transition-all py-1.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-gold after:transition-all after:duration-300 hover:after:w-full ${isScrolled
                ? "font-bold text-espresso"
                : "font-medium text-espresso-soft hover:text-espresso"
                }`}
            >
              Home
            </Link>

            {/* Shop by Category Trigger (Mega-Menu with Sub-Dropdown Flyout) — pure blurred glass, never solid white */}
            <div
              className="relative"
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMega}
            >
              <button
                type="button"
                onClick={() => setIsMegaOpen((prev) => !prev)}
                aria-expanded={isMegaOpen}
                aria-haspopup="true"
                style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
                className={`group inline-flex whitespace-nowrap items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] xl:text-[11px] uppercase tracking-[0.11em] transition-all duration-300 cursor-pointer ${isScrolled ? "font-bold" : "font-semibold"
                  } ${isMegaOpen
                    ? "liquid-glass-pill ring-1 ring-gold/75 text-gold-deep dark:text-gold-light shadow-[0_10px_28px_-8px_rgba(197,155,95,0.38)]"
                    : isScrolled
                      ? "liquid-glass-pill text-espresso hover:border-gold/70"
                      : "liquid-glass-pill border-sand text-espresso hover:border-gold"
                  }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3 w-3 text-gold-deep group-hover:text-gold transition-colors shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>Shop by Category</span>
                <svg
                  viewBox="0 0 24 24"
                  className={`h-3 w-3 shrink-0 transition-transform duration-300 ${isMegaOpen ? "rotate-180 text-gold-deep dark:text-gold-light" : "text-espresso-soft"
                    }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            {NAV_ITEMS.filter((i) => i.label !== "Home").map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => handleSelectCategory(item.category)}
                style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
                className={`relative whitespace-nowrap text-[11px] xl:text-[11.5px] uppercase tracking-[0.12em] transition-all py-1.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-gold after:transition-all after:duration-300 hover:after:w-full ${isScrolled
                  ? "font-bold text-espresso"
                  : "font-medium text-espresso-soft hover:text-espresso"
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Notification Icon, Cart Icon, CTA & Mobile Toggle */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Animated Sun <-> Moon Dark/Light Mode Sliding Toggle */}
            <div className="hidden sm:flex items-center">
              <ThemeToggle compact />
            </div>

            {/* Notification Bell + Liquid Glass Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsMegaOpen(false);
                  setIsNotifOpen((prev) => !prev);
                }}
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
                aria-expanded={isNotifOpen}
                style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full text-espresso transition-all duration-300 active:scale-92 cursor-pointer ${isScrolled
                  ? "liquid-glass-icon hover:scale-105"
                  : "border border-transparent hover:border-sand hover:bg-cream"
                  }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[19px] w-[19px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && (
                  <span
                    key={unreadCount}
                    className="animate-badge-pop absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-espresso shadow-sm"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div
                  role="region"
                  aria-label="Studio Notifications"
                  className="animate-mega-in fixed sm:absolute left-3.5 right-3.5 sm:left-auto sm:right-0 top-[76px] sm:top-13 sm:w-96 rounded-3xl liquid-glass-dropdown overflow-hidden z-50"
                >
                  <div className="flex items-center justify-between border-b border-sand/70 px-5 py-4">
                    <div>
                      <p className="font-serif text-xl font-semibold text-espresso leading-none">
                        Notifications
                      </p>
                      <p className="text-[11px] text-muted mt-1">
                        {unreadCount > 0
                          ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                          : "You are all caught up"}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="rounded-full liquid-glass-pill px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-deep hover:text-espresso transition-colors cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <ul className="max-h-80 overflow-y-auto divide-y divide-sand/60">
                    {notifications.length === 0 ? (
                      <li>
                        <AnimatedEmptyState
                          compact
                          title="No notifications yet"
                          description="Connect your backend and sign in to receive live booking and order alerts."
                        />
                      </li>
                    ) : (
                      notifications.map((notif) => (
                      <li key={notif.id}>
                        <button
                          type="button"
                          onClick={() => markNotificationRead(notif.id)}
                          className={`w-full text-left px-5 py-3.5 transition-colors hover:bg-white/55 dark:hover:bg-white/10 cursor-pointer flex items-start gap-3 ${notif.unread ? "bg-white/35 dark:bg-gold/10" : "bg-transparent"
                            }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notif.unread ? "bg-gold animate-pulse" : "bg-sand"
                              }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                                {notif.tag}
                              </span>
                              <span className="text-[11px] text-muted">
                                {notif.time}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-espresso mt-0.5 truncate">
                              {notif.title}
                            </p>
                            <p className="text-xs text-muted mt-0.5 leading-relaxed">
                              {notif.message}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Cart Bag Icon */}
            <button
              id="navbar-cart-icon"
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping cart, ${cartCount} items`}
              style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full text-espresso transition-all duration-300 active:scale-92 cursor-pointer ${isScrolled
                ? "liquid-glass-icon hover:scale-105"
                : "border border-transparent hover:border-sand hover:bg-cream"
                }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[19px] w-[19px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="animate-badge-pop absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-espresso px-1 text-[10px] font-bold text-ivory"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Auth: Show Login icon/button when logged out; HIDE it and show Profile avatar pill when logged in */}
            {!isAuthenticated ? (
              <Link
                href="/login"
                aria-label="Login with Email OTP"
                style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
                className={`hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full liquid-glass-pill px-3 py-1.5 text-[10.5px] uppercase tracking-[0.12em] hover:border-gold hover:scale-[1.03] active:scale-95 transition-all ${
                  isScrolled ? "font-bold" : "font-semibold"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3 w-3 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                <span>Login</span>
              </Link>
            ) : (
              <Link
                href="/profile"
                aria-label="Open My Profile & Addresses"
                title={user?.fullName || user?.email || "My Profile"}
                className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full liquid-glass-pill pl-1 pr-2.5 py-1 hover:border-gold hover:scale-[1.03] active:scale-95 transition-all"
              >
                <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full liquid-glass-btn-gold text-[10.5px] font-bold">
                  {(user?.fullName || user?.email || "M").trim().charAt(0).toUpperCase()}
                </span>
                <span
                  style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
                  className={`text-[10.5px] max-w-[72px] truncate ${
                    isScrolled ? "font-bold" : "font-semibold"
                  }`}
                >
                  {user?.fullName?.split(" ")[0] || "Profile"}
                </span>
              </Link>
            )}

            {/* Book Now Button — shown on xl+ so laptop 1024-1279px stays crisp & uncrowded */}
            <Link
              href="/#collection"
              style={effectiveNavTextColor ? { color: effectiveNavTextColor } : undefined}
              className={`hidden xl:inline-flex whitespace-nowrap items-center rounded-full liquid-glass-btn px-4 py-2 text-[10.5px] uppercase tracking-[0.14em] hover:scale-[1.03] active:scale-95 transition-transform ${isScrolled ? "font-bold" : "font-semibold"
                }`}
            >
              Book Now
            </Link>

            {/* 3-Dots Navbar Appearance Settings (Blur, Tint & Text Color) */}
            <NavbarSettingsMenu isScrolled={isScrolled} />

            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen(false);
                setMobileDrillCatId(null);
                setIsMobileMenuOpen((prev) => !prev);
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              className={`flex lg:hidden h-9 w-9 items-center justify-center rounded-full text-espresso transition-all active:scale-92 cursor-pointer ${isScrolled ? "liquid-glass-icon" : "border border-sand bg-cream/60 hover:bg-cream"
                }`}
            >
              <div className="relative flex h-4 w-4.5 flex-col justify-between">
                <span
                  className={`block h-[1.7px] w-full rounded-full bg-current transition-all duration-300 origin-center ${isMobileMenuOpen ? "translate-y-[7px] rotate-45" : ""
                    }`}
                />
                <span
                  className={`block h-[1.7px] w-3/4 self-end rounded-full bg-current transition-all duration-300 ${isMobileMenuOpen ? "opacity-0 scale-x-0" : ""
                    }`}
                />
                <span
                  className={`block h-[1.7px] w-full rounded-full bg-current transition-all duration-300 origin-center ${isMobileMenuOpen ? "-translate-y-[7px] -rotate-45" : ""
                    }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* =========================================================
            DESKTOP PROFESSIONAL MEGA-DROPDOWN + SUB-DROPDOWN FLYOUT
            (Left category rail -> Center grouped sub-dropdown -> Right spotlight)
            ========================================================= */}
        {isMegaOpen && (
          <div
            role="menu"
            aria-label="Shop by Category Mega Menu"
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMega}
            className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[min(1120px,calc(100vw-3rem))] z-50"
          >
            <div className="animate-mega-in rounded-[28px] liquid-glass-dropdown overflow-hidden">
              {megaLoading ? (
                <div className="grid grid-cols-12 min-h-[340px] p-6 gap-5 animate-pulse">
                  <div className="col-span-3 space-y-3">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="h-14 rounded-2xl bg-sand/45" />
                    ))}
                  </div>
                  <div className="col-span-6 grid grid-cols-2 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div key={n} className="h-16 rounded-2xl bg-sand/35" />
                    ))}
                  </div>
                  <div className="col-span-3 rounded-2xl bg-sand/40" />
                </div>
              ) : !activeMega || !spotlight ? (
                <div className="min-h-[300px] flex items-center justify-center">
                  <AnimatedEmptyState
                    compact
                    title={megaError ? "Backend Server Offline" : "No Categories Found"}
                    description={
                      megaError
                        ? "Start the Node.js + MySQL API inside /backend to load live categories and subcategories."
                        : "Add categories and subcategories inside the Admin Console to populate this menu."
                    }
                    actionLabel="↻ Retry Connection"
                    onAction={loadMegaMenu}
                  />
                </div>
              ) : (
              <div className="grid grid-cols-12 min-h-[370px]">
                {/* COLUMN 1: Primary Categories Rail (hover or click opens sub-dropdown) */}
                <div className="col-span-3 border-r border-sand/70 bg-white/25 dark:bg-black/25 p-4 flex flex-col justify-between">
                  <div>
                    <p className="px-3 pt-1 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-deep">
                      Categories
                    </p>
                    <ul className="space-y-1">
                      {megaCategories.map((cat) => {
                        const isActive = cat.id === activeMega.id;
                        return (
                          <li key={cat.id}>
                            <button
                              type="button"
                              role="menuitem"
                              onMouseEnter={() => {
                                setActiveMegaId(cat.id);
                                setHoveredSub(null);
                              }}
                              onFocus={() => {
                                setActiveMegaId(cat.id);
                                setHoveredSub(null);
                              }}
                              onClick={() => handleSelectCategory(cat.filterCategory)}
                              className={`w-full flex items-center justify-between gap-2.5 rounded-2xl px-3 py-3 text-left transition-all duration-200 cursor-pointer ${isActive
                                ? "bg-[#1C1714] dark:bg-gold/25 text-[#FAF8F5] shadow-[0_12px_28px_-8px_rgba(28,23,20,0.34)] translate-x-0.5 ring-1 ring-gold/40"
                                : "text-espresso hover:bg-white/60 dark:hover:bg-white/8"
                                }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${isActive
                                    ? "bg-gold/25 text-[#F0D7A2] border border-[#F0D7A2]/35"
                                    : "bg-white/75 dark:bg-white/8 text-gold-deep border border-white/80 dark:border-white/15"
                                    }`}
                                >
                                  <CategoryMiniIcon id={cat.id} />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-[13px] font-semibold truncate leading-tight">
                                    {cat.label}
                                  </p>
                                  <p
                                    className={`text-[10.5px] truncate mt-0.5 ${isActive ? "text-[#FAF8F5]/72" : "text-muted"
                                      }`}
                                  >
                                    {cat.countLabel}
                                  </p>
                                </div>
                              </div>
                              <svg
                                viewBox="0 0 24 24"
                                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isActive
                                  ? "text-[#F0D7A2] translate-x-0.5"
                                  : "text-muted/70"
                                  }`}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="9 18 15 12 9 6" />
                              </svg>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <Link
                    href="/#collection"
                    onClick={() => handleSelectCategory("all")}
                    className="mt-4 flex items-center justify-between rounded-2xl liquid-glass-pill px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-espresso hover:text-gold-deep transition-colors"
                  >
                    <span>View All Studio</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>

                {/* COLUMN 2: Animated Sub-Dropdown Flyout Groups */}
                <div
                  key={activeMega.id}
                  className="col-span-6 p-6 animate-subpanel-swap flex flex-col"
                >
                  <div className="flex items-end justify-between border-b border-sand/70 pb-3.5 mb-5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                        Sub-Categories · {activeMega.countLabel}
                      </p>
                      <h3 className="font-serif text-3xl font-semibold text-espresso leading-tight mt-0.5">
                        {activeMega.label}
                      </h3>
                    </div>
                    <p className="text-xs text-muted max-w-[200px] text-right">
                      {activeMega.tagline}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-6 flex-1">
                    {activeMega.groups.map((group) => (
                      <div key={group.heading}>
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-espresso-soft mb-3 flex items-center gap-2">
                          <span className="h-1 w-4 rounded-full bg-gold" />
                          {group.heading}
                        </p>
                        <ul className="space-y-1.5">
                          {group.items.map((sub) => {
                            const isSubHovered = hoveredSub?.label === sub.label;
                            return (
                              <li key={sub.label}>
                                <Link
                                  href={sub.href}
                                  onMouseEnter={() => setHoveredSub(sub)}
                                  onFocus={() => setHoveredSub(sub)}
                                  onClick={() => handleSelectCategory(sub.category)}
                                  className={`group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-all duration-200 ${isSubHovered
                                    ? "bg-white/95 dark:bg-white/12 shadow-[0_8px_22px_-8px_rgba(28,23,20,0.16)] translate-x-0.5 ring-1 ring-gold/40"
                                    : "hover:bg-white/70 dark:hover:bg-white/8"
                                    }`}
                                >
                                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-sand/80 bg-[#16110E]">
                                    <Image
                                      src={sub.image}
                                      alt={sub.label}
                                      fill
                                      sizes="40px"
                                      className={`object-cover transition-transform duration-300 ${sub.image.includes("/banner-") ? "object-right" : "object-center"
                                        } ${isSubHovered ? "scale-110" : "group-hover:scale-105"}`}
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        className={`text-[13px] font-semibold truncate transition-colors ${isSubHovered ? "text-gold-deep" : "text-espresso group-hover:text-gold-deep"
                                          }`}
                                      >
                                        {sub.label}
                                      </span>
                                      {sub.badge && (
                                        <span
                                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${sub.badge === "New"
                                            ? "bg-[#1C1714] dark:bg-gold text-[#F0D7A2] dark:text-[#1C1714]"
                                            : sub.badge === "Pro"
                                              ? "bg-gold/25 text-gold-deep"
                                              : "bg-cream border border-gold/30 text-espresso"
                                            }`}
                                        >
                                          {sub.badge}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-muted truncate mt-0.5">
                                      {sub.description}
                                    </p>
                                  </div>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 3: Dynamic Featured Editorial Spotlight (updates live on sub-category hover!) */}
                <div className="col-span-3 p-4 flex">
                  <div className="group relative flex flex-1 flex-col overflow-hidden rounded-2xl bg-[#16110E] text-[#FAF8F5] shadow-[0_18px_40px_-14px_rgba(28,23,20,0.45)]">
                    <Image
                      key={spotlight.image}
                      src={spotlight.image}
                      alt={spotlight.title}
                      fill
                      sizes="280px"
                      className={`animate-mega-in object-cover transition-transform duration-700 group-hover:scale-105 ${isWideBanner ? "object-right" : "object-center"
                        }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16110E]/95 via-[#16110E]/40 to-[#16110E]/15" />

                    <div className="relative z-10 p-4 flex flex-col justify-between h-full">
                      <span
                        key={`badge-${spotlight.title}`}
                        className="animate-subpanel-swap self-start rounded-full liquid-glass-dark px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#F0D7A2]"
                      >
                        {spotlight.badge}
                      </span>

                      <div key={`copy-${spotlight.title}`} className="animate-hero-copy">
                        <p className="font-serif text-2xl font-semibold leading-tight text-[#FAF8F5]">
                          {spotlight.title}
                        </p>
                        <p className="text-[11.5px] text-[#FAF8F5]/82 mt-1">
                          {spotlight.subtitle}
                        </p>
                        <div className="mt-3.5 flex items-center justify-between gap-2">
                          <span className="font-serif text-2xl font-semibold text-[#F0D7A2]">
                            {spotlight.price}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleFeaturedAdd(spotlight.itemId, e.currentTarget, spotlight.image)}
                            className={`liquid-glass-btn-gold rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] active:scale-95 transition-transform cursor-pointer ${
                              spotlight.itemId && getCartQty(spotlight.itemId) > 0
                                ? "ring-2 ring-emerald-500/70"
                                : ""
                            }`}
                          >
                            {spotlight.itemId && getCartQty(spotlight.itemId) > 0
                              ? `✓ In Bag (${getCartQty(spotlight.itemId)})`
                              : "Add +"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================
          MOBILE LIQUID GLASS FULL-HEIGHT SLIDE-OUT DRAWER
          with Animated Drill-Down "Shop by Category" -> Sub-Categories
          ========================================================= */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
      >
        {/* Backdrop blur */}
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="absolute inset-0 bg-[#0C0907]/62 backdrop-blur-sm"
        />

        {/* Glass Drawer Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          className={`absolute right-0 top-0 bottom-0 flex w-[min(92vw,390px)] flex-col liquid-glass-dropdown rounded-l-[28px] overflow-hidden transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-sand/60 px-5 py-4 gap-2">
            <BrandLogo compact={false} />
            <div className="flex items-center gap-2">
              <ThemeToggle compact />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="flex h-9 w-9 items-center justify-center rounded-full liquid-glass-icon text-espresso active:scale-90 transition-transform cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Drawer Content: Either Root Menu OR Animated Sub-Category Drilldown */}
          <div className="relative flex-1 overflow-y-auto px-4 py-5">
            {!mobileDrillCat ? (
              <div className="animate-drawer-slide space-y-5">
                {/* Shop by Category visual cards */}
                <div>
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-deep mb-3">
                    Shop by Category
                  </p>
                  <div className="grid grid-cols-1 gap-2.5">
                    {megaLoading ? (
                      [1, 2, 3].map((n) => (
                        <div key={n} className="h-18 rounded-2xl bg-sand/40 animate-pulse" />
                      ))
                    ) : megaCategories.length === 0 ? (
                      <AnimatedEmptyState
                        compact
                        title={megaError ? "No Live Data" : "No Categories"}
                        description={
                          megaError
                            ? "Start your backend server to load categories."
                            : "Create categories in the Admin Console."
                        }
                        actionLabel="↻ Retry"
                        onAction={loadMegaMenu}
                      />
                    ) : (
                      megaCategories.map((cat, idx) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setMobileDrillCatId(cat.id)}
                        style={{ animationDelay: `${idx * 45}ms` }}
                        className="animate-hero-copy group relative flex items-center justify-between gap-3 rounded-2xl liquid-glass-surface p-3 text-left active:scale-[0.98] transition-transform cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/80 bg-espresso">
                            <Image
                              src={cat.image}
                              alt={cat.label}
                              fill
                              sizes="48px"
                              className="object-cover object-right"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-serif text-xl font-semibold text-espresso leading-tight truncate">
                              {cat.label}
                            </p>
                            <p className="text-[11px] text-muted truncate">
                              {cat.tagline}
                            </p>
                          </div>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full liquid-glass-pill text-gold-deep group-hover:translate-x-0.5 transition-transform">
                          ›
                        </span>
                      </button>
                    ))
                    )}
                  </div>
                </div>

                {/* Quick Links */}
                <div className="border-t border-sand/70 pt-4">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted mb-2">
                    Explore Studio
                  </p>
                  <div className="space-y-1">
                    {NAV_ITEMS.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => handleSelectCategory(item.category)}
                        className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-espresso hover:bg-white/60 dark:hover:bg-white/8 active:scale-[0.98] transition-all"
                      >
                        <span>{item.label}</span>
                        <span className="text-gold">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Drill-Down Sub-Category View */
              <div key={mobileDrillCat.id} className="animate-drawer-slide space-y-5">
                <button
                  type="button"
                  onClick={() => setMobileDrillCatId(null)}
                  className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-espresso active:scale-95 transition-transform cursor-pointer"
                >
                  <span>←</span>
                  <span>All Categories</span>
                </button>

                {/* Category visual banner */}
                <div className="relative h-32 w-full overflow-hidden rounded-2xl bg-[#16110E] shadow-md">
                  <Image
                    src={mobileDrillCat.image}
                    alt={mobileDrillCat.label}
                    fill
                    sizes="340px"
                    className="object-cover object-right"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#16110E]/90 via-[#16110E]/55 to-transparent" />
                  <div className="relative z-10 flex h-full flex-col justify-end p-4 text-[#FAF8F5]">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#F0D7A2]">
                      {mobileDrillCat.countLabel}
                    </span>
                    <h3 className="font-serif text-3xl font-semibold leading-none mt-1">
                      {mobileDrillCat.label}
                    </h3>
                  </div>
                </div>

                {/* Grouped sub-category links */}
                <div className="space-y-5">
                  {mobileDrillCat.groups.map((group) => (
                    <div key={group.heading}>
                      <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-2.5 flex items-center gap-2">
                        <span className="h-1 w-3.5 rounded-full bg-gold" />
                        {group.heading}
                      </p>
                      <div className="space-y-2">
                        {group.items.map((sub) => (
                          <a
                            key={sub.label}
                            href={sub.href}
                            onClick={() => handleSelectCategory(sub.category)}
                            className="flex items-center justify-between gap-3 rounded-2xl liquid-glass-surface p-3 active:scale-[0.98] transition-transform"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/80 bg-espresso">
                                <Image
                                  src={sub.image}
                                  alt={sub.label}
                                  fill
                                  sizes="48px"
                                  className={`object-cover ${sub.image.includes("/banner-") ? "object-right" : "object-center"
                                    }`}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-semibold text-espresso truncate">
                                    {sub.label}
                                  </span>
                                  {sub.badge && (
                                    <span className="shrink-0 rounded-full bg-[#1C1714] px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#F0D7A2]">
                                      {sub.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-muted mt-0.5 truncate">
                                  {sub.description}
                                </p>
                              </div>
                            </div>
                            <span className="text-gold text-sm shrink-0">→</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="border-t border-sand/60 p-4 space-y-2">
            {!isAuthenticated ? (
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="liquid-glass-btn flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] active:scale-[0.98] transition-transform"
              >
                <span>Login / Sign Up (Email OTP)</span>
              </Link>
            ) : (
              <Link
                href="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="liquid-glass-pill flex w-full items-center justify-between rounded-full px-4 py-2.5 text-xs font-semibold text-espresso"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full liquid-glass-btn-gold text-xs font-bold shrink-0">
                    {(user?.fullName || user?.email || "M").trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">{user?.fullName || user?.email}</span>
                </span>
                <span className="text-gold-deep uppercase tracking-[0.12em] text-[10px]">
                  Profile →
                </span>
              </Link>
            )}
            <Link
              href="/#collection"
              onClick={() => handleSelectCategory(mobileDrillCat?.filterCategory ?? "all")}
              className="liquid-glass-btn-gold flex w-full items-center justify-center rounded-full px-5 py-3.5 text-xs font-bold uppercase tracking-[0.18em] active:scale-[0.98] transition-transform"
            >
              {mobileDrillCat ? `Explore ${mobileDrillCat.label}` : "Book Studio Session"}
            </Link>
          </div>
        </aside>
      </div>
    </header>
  );
}
