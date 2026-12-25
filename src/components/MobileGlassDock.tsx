"use client";

import React from "react";
import Link from "next/link";
import { useStudio } from "@/context/StudioContext";

/**
 * Floating iOS-style Liquid Glass bottom quick-dock shown exclusively on mobile
 * & small tablets (< lg) for effortless thumb navigation and animated feedback.
 */
export function MobileGlassDock() {
  const { cartCount, unreadCount, setIsCartOpen, setActiveCategory } = useStudio();

  const openMobileAlerts = () => {
    window.dispatchEvent(new CustomEvent("mhs:open-notifications"));
  };

  const openMobileCategories = () => {
    window.dispatchEvent(new CustomEvent("mhs:open-categories"));
  };

  return (
    <div className="fixed bottom-3.5 left-3.5 right-3.5 z-40 lg:hidden flex justify-center pointer-events-none">
      <nav
        aria-label="Mobile Quick Navigation"
        className="pointer-events-auto liquid-glass-dock flex w-full max-w-sm items-center justify-around rounded-full px-2 py-1.5"
      >
        <a
          href="#home"
          className="flex flex-col items-center gap-0.5 rounded-full px-3.5 py-1.5 text-espresso active:scale-90 transition-transform"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[19px] w-[19px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
          </svg>
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em]">
            Home
          </span>
        </a>

        <button
          type="button"
          onClick={openMobileCategories}
          className="flex flex-col items-center gap-0.5 rounded-full px-3.5 py-1.5 text-espresso active:scale-90 transition-transform cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[19px] w-[19px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="2" />
            <rect x="14" y="3" width="7" height="7" rx="2" />
            <rect x="3" y="14" width="7" height="7" rx="2" />
            <rect x="14" y="14" width="7" height="7" rx="2" />
          </svg>
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em]">
            Shop
          </span>
        </button>

        <Link
          href="/#services"
          onClick={() => setActiveCategory("all")}
          className="liquid-glass-btn-gold flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:scale-90 transition-transform animate-float-gentle"
          aria-label="Explore Animated Services"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.4l-1.9-5.3L5 10.2l5.1-1.9L12 3z" />
          </svg>
        </Link>

        <button
          type="button"
          onClick={openMobileAlerts}
          className="relative flex flex-col items-center gap-0.5 rounded-full px-3.5 py-1.5 text-espresso active:scale-90 transition-transform cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[19px] w-[19px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {unreadCount > 0 && (
            <span className="animate-badge-pop absolute right-2 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-espresso">
              {unreadCount}
            </span>
          )}
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em]">
            Alerts
          </span>
        </button>

        <button
          id="mobile-cart-icon"
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center gap-0.5 rounded-full px-3.5 py-1.5 text-espresso active:scale-90 transition-transform cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[19px] w-[19px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          {cartCount > 0 && (
            <span className="animate-badge-pop absolute right-2 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-espresso px-1 text-[9px] font-bold text-ivory">
              {cartCount}
            </span>
          )}
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em]">
            Bag
          </span>
        </button>
      </nav>
    </div>
  );
}
