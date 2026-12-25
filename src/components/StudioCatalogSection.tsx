"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  formatINR,
  type CatalogItem,
  type StudioCategory,
} from "@/data/studioData";
import { catalogApi, wishlistApi } from "@/lib/api";
import { useStudio } from "@/context/StudioContext";
import { ScrollReveal } from "./ScrollReveal";
import { AnimatedEmptyState } from "./AnimatedEmptyState";
import { triggerFlyToCart } from "./FlyToCart";

const FILTER_TABS: { id: StudioCategory; label: string }[] = [
  { id: "all", label: "All Studio" },
  { id: "cutting", label: "Hair Cutting" },
  { id: "solutions", label: "Solutions" },
  { id: "wigs", label: "Custom Wigs" },
];

export function StudioCatalogSection() {
  const {
    activeCategory,
    setActiveCategory,
    addToCart,
    getCartQty,
    token,
    isAuthenticated,
    pushToast,
  } = useStudio();

  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [offlineError, setOfflineError] = useState(false);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());

  const loadProducts = useCallback(() => {
    setLoading(true);
    setOfflineError(false);
    catalogApi
      .getProducts("all")
      .then((res) => {
        if (Array.isArray(res.products)) {
          setCatalog(res.products);
        } else {
          setCatalog([]);
        }
      })
      .catch(() => {
        // ZERO static fallback — show animated empty/offline state
        setCatalog([]);
        setOfflineError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      loadProducts();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [loadProducts]);

  // Load current user's wishlist from MySQL when logged in
  useEffect(() => {
    if (!token) return;
    let active = true;
    wishlistApi
      .list(token)
      .then((res) => {
        if (active && Array.isArray(res.wishlist)) {
          setWishlistedIds(new Set(res.wishlist.map((w) => w.productId)));
        }
      })
      .catch(() => {
        // Ignore when offline
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleToggleWishlist = async (item: CatalogItem) => {
    const currentlyIn = wishlistedIds.has(item.id);
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      if (currentlyIn) next.delete(item.id);
      else next.add(item.id);
      return next;
    });

    if (isAuthenticated && token) {
      try {
        const res = await wishlistApi.toggle(token, item.id);
        pushToast(
          res.wishlisted ? "Saved to Wishlist" : "Removed from Wishlist",
          item.name
        );
        return;
      } catch {
        // Fall through
      }
    }
    pushToast(
      currentlyIn ? "Removed from Wishlist" : "Added to Wishlist",
      `${item.name}${!isAuthenticated ? " (login to sync)" : ""}`
    );
  };

  const visibleItems =
    activeCategory === "all"
      ? catalog
      : catalog.filter((item) => item.category === activeCategory);

  return (
    <section
      id="collection"
      aria-labelledby="collection-heading"
      className="relative py-16 sm:py-22 bg-cream/65 border-t border-sand/80 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6rem] top-16 h-72 w-72 rounded-full bg-gold/14 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-5rem] bottom-16 h-72 w-72 rounded-full bg-gold-light/12 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-gold-deep mb-3">
              Curated Menu &amp; Shop
            </span>
            <h2
              id="collection-heading"
              className="font-serif text-4xl sm:text-5xl font-medium text-espresso leading-[1.06]"
            >
              Signature <span className="italic text-gold-deep">Offerings</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter studio offerings"
            className="inline-flex overflow-x-auto no-scrollbar gap-1.5 rounded-full liquid-glass-surface p-1.5 max-w-full"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`shrink-0 rounded-full px-4 sm:px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] transition-all duration-300 active:scale-95 cursor-pointer ${
                    active
                      ? "liquid-glass-btn"
                      : "text-espresso-soft hover:bg-white/40 dark:hover:bg-white/10 hover:text-espresso"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Loading Shimmer Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-[26px] liquid-glass-surface p-4 space-y-4 animate-pulse"
              >
                <div className="aspect-[16/11] rounded-2xl bg-sand/45" />
                <div className="h-5 w-3/4 rounded-full bg-sand/50" />
                <div className="h-3 w-1/2 rounded-full bg-sand/35" />
                <div className="h-10 w-full rounded-full bg-sand/45" />
              </div>
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-[30px] liquid-glass-surface">
            <AnimatedEmptyState
              title={
                offlineError
                  ? "No Live Data — Backend Offline"
                  : "No Products Found"
              }
              description={
                offlineError
                  ? "Your storefront uses strictly live MySQL data with no static fallback. Start the Node.js API server (cd backend && node app.js) and click Retry."
                  : "No offerings match this category yet. Add products inside the Admin Console to display them here."
              }
              actionLabel="↻ Retry Loading Products"
              onAction={loadProducts}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {visibleItems.map((item, idx) => {
              const isWishlisted = wishlistedIds.has(item.id);
              const qtyInCart = getCartQty(item.id);
              const inBag = qtyInCart > 0;
              return (
                <ScrollReveal key={`${activeCategory}-${item.id}`} delayMs={idx * 65} direction="up" className="h-full">
                  <article className="group flex h-full flex-col overflow-hidden rounded-[26px] liquid-glass-surface liquid-glass-sheen transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-14px_rgba(28,23,20,0.2)] active:scale-[0.985]">
                    <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#16110E]">
                      <Link href={`/products/${item.id}`} className="block absolute inset-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className={`object-cover transition-transform duration-700 group-hover:scale-108 ${
                            item.image.includes("/banner-") ? "object-right" : "object-center"
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/62 via-transparent to-transparent" />
                      </Link>

                      {item.badge && (
                        <span className="pointer-events-none absolute left-3 top-3 rounded-full liquid-glass-dark px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white">
                          {item.badge}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleWishlist(item)}
                        aria-label={isWishlisted ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
                        className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full liquid-glass-dark transition-all active:scale-75 cursor-pointer ${
                          isWishlisted ? "text-[#F0929C] scale-105" : "text-white hover:text-[#F0D7A2]"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill={isWishlisted ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>

                      <span className="pointer-events-none absolute bottom-2.5 left-3.5 rounded-full liquid-glass-dark px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#F0D7A2]">
                        {item.categoryLabel}
                      </span>

                      {inBag && (
                        <span className="pointer-events-none animate-badge-pop absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-gold/92 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#1C1714] shadow-md">
                          <span>✓</span>
                          <span>In Bag ({qtyInCart})</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.id}`}
                          className="font-serif text-[21px] font-semibold text-espresso leading-tight hover:text-gold-deep transition-colors"
                        >
                          {item.name}
                        </Link>
                        <span className="rounded-full liquid-glass-pill px-2.5 py-0.5 font-serif text-lg font-semibold text-gold-deep shrink-0">
                          {formatINR(item.price)}
                        </span>
                      </div>

                      <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted mt-1.5">
                        {item.durationOrSize} · Home +₹500
                      </p>

                      <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-muted line-clamp-2 flex-1">
                        {item.description}
                      </p>

                      <div className="mt-4 flex items-center gap-2">
                        <Link
                          href={`/products/${item.id}`}
                          className="liquid-glass-btn flex-1 inline-flex items-center justify-center rounded-full py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-[0.15em] active:scale-[0.97] transition-transform"
                        >
                          View &amp; Book
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => {
                            triggerFlyToCart(e.currentTarget, item.image);
                            addToCart(item);
                          }}
                          aria-label={
                            inBag
                              ? `${item.name} already in bag (${qtyInCart}). Click to add another.`
                              : `Quick add ${item.name} to bag`
                          }
                          title={
                            inBag
                              ? `Added (${qtyInCart}) — click to add more`
                              : "Quick Add to Bag"
                          }
                          className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center active:scale-90 transition-all cursor-pointer ${
                            inBag
                              ? "liquid-glass-btn-gold ring-2 ring-emerald-500/70 font-bold text-[#1C1714]"
                              : "liquid-glass-btn-gold"
                          }`}
                        >
                          {inBag ? (
                            <span className="text-sm font-extrabold leading-none">✓</span>
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                              <line x1="3" y1="6" x2="21" y2="6" />
                              <line x1="12" y1="11" x2="12" y2="17" />
                              <line x1="9" y1="14" x2="15" y2="14" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
