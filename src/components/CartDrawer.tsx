"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/data/studioData";
import { useStudio } from "@/context/StudioContext";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    isAuthenticated,
    pushToast,
    toasts,
    dismissToast,
  } = useStudio();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCartOpen(false);
    };
    if (isCartOpen) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, setIsCartOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden={!isCartOpen}
        onClick={() => setIsCartOpen(false)}
        className={`fixed inset-0 z-50 bg-[#0C0907]/60 backdrop-blur-[4px] transition-opacity duration-300 ${
          isCartOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Slide-over Liquid Glass Cart Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className={`fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col liquid-glass-dropdown rounded-l-[28px] overflow-hidden transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-sand/70 px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-espresso leading-none">
              Your Bag
            </h2>
            <p className="text-xs text-muted mt-1">
              {cartCount} {cartCount === 1 ? "item" : "items"} selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full liquid-glass-icon text-espresso active:scale-90 transition-transform cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream border border-sand text-gold-deep mb-4">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <p className="font-serif text-2xl font-medium text-espresso">
                Your bag is empty
              </p>
              <p className="mt-1.5 text-sm text-muted max-w-xs">
                Explore precision hair cuts, restorative elixirs, and custom wigs to add them here.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 rounded-full bg-espresso px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-gold hover:text-espresso transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-sand">
              {cart.map((item) => (
                <li key={item.cartKey} className="flex gap-4 py-4 first:pt-0">
                  <div className="relative h-22 w-20 shrink-0 overflow-hidden rounded-xl border border-sand bg-[#16110E]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className={`object-cover ${
                        item.image.includes("/banner-") ? "object-right" : "object-center"
                      }`}
                    />
                  </div>
                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                          {item.categoryLabel}
                        </p>
                        <h3 className="font-serif text-lg font-semibold text-espresso truncate">
                          {item.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                              item.serviceMode === "home"
                                ? "bg-gold/25 text-gold-deep"
                                : "bg-cream text-espresso-soft"
                            }`}
                          >
                            {item.serviceMode === "home"
                              ? `Home Service (+${formatINR(item.homeServiceFee)})`
                              : "In-Studio"}
                          </span>
                          {item.bookingDate && item.bookingTime && (
                            <span className="rounded-full bg-cream px-2 py-0.5 text-[9.5px] text-muted">
                              {item.bookingDate} · {item.bookingTime}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted hover:text-espresso transition-colors p-1 cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                        </svg>
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full liquid-glass-pill">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartKey, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="h-7 w-7 flex items-center justify-center text-espresso hover:text-gold-deep cursor-pointer"
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold text-espresso">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartKey, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="h-7 w-7 flex items-center justify-center text-espresso hover:text-gold-deep cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-serif text-lg font-semibold text-espresso">
                        {formatINR((item.price + item.homeServiceFee) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer / Subtotal + Proceed to Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-sand/60 bg-cream/40 px-6 py-5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Subtotal
              </span>
              <span className="font-serif text-2xl font-semibold text-espresso">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <p className="text-[11px] text-muted mb-4">
              Add Home Service (+₹500) or apply promo codes at checkout.
            </p>
            <Link
              href={isAuthenticated ? "/checkout" : "/login?redirect=/checkout"}
              onClick={() => {
                setIsCartOpen(false);
                if (!isAuthenticated) {
                  pushToast(
                    "Login Required",
                    "Please verify your email OTP to continue to Checkout."
                  );
                }
              }}
              className="liquid-glass-btn-gold flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.2em] active:scale-[0.98] transition-transform"
            >
              <span>{isAuthenticated ? "Proceed to Checkout" : "Login & Checkout"}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </aside>

      {/* Live Liquid Glass Toast Notifications (raised above mobile dock) */}
      <div
        aria-live="polite"
        className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 flex flex-col gap-2.5 sm:w-80 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-toast-in pointer-events-auto flex items-start justify-between gap-3 rounded-2xl liquid-glass-dark bg-[#1A1512]/88 px-4 py-3.5 text-[#FAF8F5]"
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#F0D7A2]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F0D7A2]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-[#FAF8F5]/85 mt-0.5">{toast.description}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#FAF8F5]/65 hover:text-[#FAF8F5] cursor-pointer text-xs"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
