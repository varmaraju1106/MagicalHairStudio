"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  HOME_SERVICE_FEE,
  STORE_TIME_SLOTS,
  formatINR,
  type CatalogItem,
} from "@/data/studioData";
import { useStudio, type ServiceMode } from "@/context/StudioContext";
import { LiquidGlassSurface } from "./LiquidGlassFilters";
import { ScrollReveal } from "./ScrollReveal";
import { triggerFlyToCart } from "./FlyToCart";

interface ProductDetailClientProps {
  item: CatalogItem;
  similarItems: CatalogItem[];
}

interface DayOption {
  key: string;
  weekday: string;
  dateLabel: string;
}

export function ProductDetailClient({
  item,
  similarItems,
}: ProductDetailClientProps) {
  const { addToCart, setIsCartOpen, getCartQty } = useStudio();
  const mainQtyInCart = getCartQty(item.id);

  const [selectedImage, setSelectedImage] = useState(item.gallery[0] ?? item.image);
  const [serviceMode, setServiceMode] = useState<ServiceMode>("store");
  const [days, setDays] = useState<DayOption[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>(STORE_TIME_SLOTS[1]);
  const [selectedStylist, setSelectedStylist] = useState<string>(item.stylists[0] ?? "Any Senior Stylist");
  const [homeAddress, setHomeAddress] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const similarScrollRef = useRef<HTMLDivElement>(null);

  // Build upcoming 7 day options client-side (avoids Next.js 16 prerender new Date() errors)
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const now = new Date();
      const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const nextDays: DayOption[] = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        return {
          key: `${weekdays[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`,
          weekday: i === 0 ? "Today" : i === 1 ? "Tmrw" : weekdays[d.getDay()],
          dateLabel: `${d.getDate()} ${months[d.getMonth()]}`,
        };
      });
      setDays(nextDays);
      setSelectedDay(nextDays[0].key);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const homeFee = serviceMode === "home" ? HOME_SERVICE_FEE : 0;
  const totalPrice = (item.price + homeFee) * quantity;
  const savings = useMemo(
    () => (item.originalPrice ? Math.max(0, item.originalPrice - item.price) : 0),
    [item.originalPrice, item.price]
  );
  const isWideSelected = selectedImage.includes("/banner-");

  const handleAddToBag = (openDrawer = false, sourceEl?: HTMLElement | null) => {
    if (!openDrawer) {
      triggerFlyToCart(sourceEl ?? null, selectedImage);
    }
    addToCart(item, {
      serviceMode,
      bookingDate: selectedDay || undefined,
      bookingTime: selectedTime,
      stylist: selectedStylist,
      homeAddress: serviceMode === "home" ? homeAddress.trim() || undefined : undefined,
      quantity,
    });
    if (openDrawer) setIsCartOpen(true);
  };

  const scrollSimilar = (dir: -1 | 1) => {
    similarScrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <div className="relative bg-ivory text-espresso overflow-hidden pb-28 lg:pb-16">
      {/* Ambient refraction orbs visible through dark & light Liquid Glass surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-gold/18 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[420px] h-96 w-96 rounded-full bg-gold-light/16 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.3s" }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Breadcrumb & Back Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
          <Link
            href="/#collection"
            className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso hover:text-gold-deep active:scale-95 transition-all"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Collection</span>
          </Link>

          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-xs text-muted">
            <Link href="/#home" className="hover:text-espresso transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/#collection" className="hover:text-espresso transition-colors">
              {item.categoryLabel}
            </Link>
            <span>/</span>
            <span className="text-espresso font-medium truncate max-w-[200px]">
              {item.name}
            </span>
          </nav>
        </div>

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Editorial Image Gallery */}
          <ScrollReveal direction="up" className="lg:col-span-6 lg:sticky lg:top-24">
            <LiquidGlassSurface
              variant="light"
              interactive
              className="rounded-[30px] p-2.5 sm:p-3"
            >
              <div className="relative aspect-[4/4.2] sm:aspect-[4/3.6] w-full overflow-hidden rounded-[22px] bg-[#16110E]">
                <Image
                  key={selectedImage}
                  src={selectedImage}
                  alt={item.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={`animate-mega-in object-cover transition-transform duration-700 hover:scale-105 ${
                    isWideSelected ? "object-right" : "object-center"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 pointer-events-none" />

                {item.badge && (
                  <span className="absolute left-4 top-4 rounded-full liquid-glass-dark px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
                    {item.badge}
                  </span>
                )}

                <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full liquid-glass-dark px-3 py-1.5 text-[11px] font-semibold text-white">
                  <span className="text-[#F4C86A]">★</span>
                  <span>{item.rating.toFixed(1)}</span>
                  <span className="opacity-75">({item.reviewsCount})</span>
                </span>

                <span className="absolute bottom-4 left-4 rounded-full liquid-glass-dark px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F0D7A2]">
                  {item.durationOrSize}
                </span>
              </div>

              {/* Thumbnail strip */}
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {item.gallery.map((img, idx) => {
                  const active = img === selectedImage;
                  return (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      aria-label={`View gallery photo ${idx + 1}`}
                      className={`relative aspect-[16/10] overflow-hidden rounded-2xl border-2 transition-all active:scale-95 cursor-pointer ${
                        active
                          ? "border-gold shadow-[0_8px_22px_-6px_rgba(197,155,95,0.45)] scale-[1.01]"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${item.name} view ${idx + 1}`}
                        fill
                        sizes="180px"
                        className={`object-cover ${
                          img.includes("/banner-") ? "object-right" : "object-center"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </LiquidGlassSurface>

            {/* Quick Studio Trust Badges below gallery */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              {[
                { label: "Sanitized Kit", sub: "100% hygienic" },
                { label: "Home Service", sub: "Only +₹500" },
                { label: "Free Reschedule", sub: "4h prior notice" },
              ].map((perk) => (
                <div
                  key={perk.label}
                  className="rounded-2xl liquid-glass-pill px-3 py-3 text-center"
                >
                  <p className="text-[11px] font-semibold text-espresso leading-tight">
                    {perk.label}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">{perk.sub}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>

          {/* RIGHT: Details, Home Service (+₹500), Date & Store Time Slot Booker */}
          <ScrollReveal direction="up" delayMs={100} className="lg:col-span-6 space-y-6">
            {/* Header Info */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-full liquid-glass-pill px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  {item.categoryLabel}
                </span>
                {savings > 0 && (
                  <span className="rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-[10.5px] font-semibold text-gold-deep">
                    Save {formatINR(savings)}
                  </span>
                )}
                {mainQtyInCart > 0 && (
                  <span className="animate-badge-pop inline-flex items-center gap-1.5 rounded-full bg-emerald-500/18 border border-emerald-500/45 px-3 py-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                    <span>✓</span>
                    <span>Already in Your Bag ({mainQtyInCart})</span>
                  </span>
                )}
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-espresso leading-[1.06]">
                {item.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="font-serif text-4xl font-semibold text-gold-deep">
                  {formatINR(item.price)}
                </span>
                {item.originalPrice && (
                  <span className="text-lg text-muted line-through">
                    {formatINR(item.originalPrice)}
                  </span>
                )}
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                  · {item.durationOrSize}
                </span>
              </div>

              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-espresso-soft">
                {item.longDescription}
              </p>

              {/* Spec Highlights */}
              <div className="mt-4 flex flex-wrap gap-2">
                {item.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-full liquid-glass-pill px-3.5 py-1.5 text-xs font-medium text-espresso"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {/* =====================================================
                BOOKING CARD: In-Studio vs Home Service (+₹500) + Time Slot
                ===================================================== */}
            <LiquidGlassSurface
              variant="light"
              interactive={false}
              className="rounded-[28px] p-5 sm:p-6 space-y-5"
            >
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-2.5">
                  Choose Service Location
                </p>

                {/* Animated Sliding Segmented Toggle: In-Studio vs Home Service +₹500 */}
                <div
                  role="radiogroup"
                  aria-label="Service location"
                  className="relative grid grid-cols-2 rounded-full liquid-glass-pill p-1"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-all duration-400 ease-[cubic-bezier(0.34,1.3,0.64,1)] ${
                      serviceMode === "home"
                        ? "translate-x-[calc(100%+4px)] liquid-glass-btn-gold"
                        : "translate-x-0 liquid-glass-btn"
                    }`}
                  />

                  <button
                    type="button"
                    role="radio"
                    aria-checked={serviceMode === "store"}
                    onClick={() => setServiceMode("store")}
                    className={`relative z-10 flex flex-col items-center rounded-full py-2.5 px-2 text-center transition-colors cursor-pointer ${
                      serviceMode === "store" ? "text-[#FAF8F5]" : "text-espresso"
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em]">
                      In-Studio Visit
                    </span>
                    <span className="text-[10px] opacity-80">Complimentary</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={serviceMode === "home"}
                    onClick={() => setServiceMode("home")}
                    className={`relative z-10 flex flex-col items-center rounded-full py-2.5 px-2 text-center transition-colors cursor-pointer ${
                      serviceMode === "home" ? "text-[#1C1714]" : "text-espresso"
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em]">
                      Home Service
                    </span>
                    <span className="text-[10px] font-semibold opacity-90">
                      + {formatINR(HOME_SERVICE_FEE)}
                    </span>
                  </button>
                </div>

                {/* Animated Home Service Address field */}
                <div
                  className={`overflow-hidden transition-all duration-400 ${
                    serviceMode === "home" ? "max-h-40 opacity-100 mt-4" : "max-h-0 opacity-0 mt-0"
                  }`}
                >
                  <label
                    htmlFor="home-address"
                    className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5"
                  >
                    Doorstep Address (Home Service +{formatINR(HOME_SERVICE_FEE)})
                  </label>
                  <input
                    id="home-address"
                    type="text"
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    placeholder="Flat / House No., Street, Landmark"
                    className="w-full rounded-2xl border border-sand bg-white/60 dark:bg-black/30 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all"
                  />
                </div>
              </div>

              {/* Date Picker Strip */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                    Select Date
                  </p>
                  {selectedDay && (
                    <span className="text-xs font-medium text-muted">{selectedDay}</span>
                  )}
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {days.map((d) => {
                    const active = selectedDay === d.key;
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => setSelectedDay(d.key)}
                        className={`shrink-0 flex flex-col items-center min-w-[68px] rounded-2xl px-3 py-2.5 transition-all active:scale-95 cursor-pointer ${
                          active
                            ? "liquid-glass-btn-gold font-bold"
                            : "liquid-glass-pill text-espresso hover:border-gold/60"
                        }`}
                      >
                        <span className="text-[10px] uppercase tracking-[0.12em] opacity-80">
                          {d.weekday}
                        </span>
                        <span className="text-xs font-semibold mt-0.5 whitespace-nowrap">
                          {d.dateLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Store / Home Time Slot Picker */}
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-2.5">
                  Book {serviceMode === "home" ? "Arrival" : "Store"} Time Slot
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {STORE_TIME_SLOTS.map((slot) => {
                    const active = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`rounded-xl py-2.5 px-2 text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                          active
                            ? "liquid-glass-btn"
                            : "liquid-glass-pill text-espresso hover:border-gold/70"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Stylist */}
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-2.5">
                  Preferred Specialist
                </p>
                <div className="flex flex-wrap gap-2">
                  {item.stylists.map((stylist) => {
                    const active = selectedStylist === stylist;
                    return (
                      <button
                        key={stylist}
                        type="button"
                        onClick={() => setSelectedStylist(stylist)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                          active
                            ? "liquid-glass-btn-gold"
                            : "liquid-glass-pill text-espresso hover:border-gold/60"
                        }`}
                      >
                        {stylist}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Live Price Summary */}
              <div className="border-t border-sand/80 pt-4 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Base price × {quantity}</span>
                  <span className="font-medium text-espresso">
                    {formatINR(item.price * quantity)}
                  </span>
                </div>
                {serviceMode === "home" && (
                  <div className="flex items-center justify-between text-sm animate-hero-copy">
                    <span className="text-gold-deep font-medium">
                      Home Service Add-On
                    </span>
                    <span className="font-semibold text-gold-deep">
                      + {formatINR(HOME_SERVICE_FEE * quantity)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-sand/60">
                  <div className="inline-flex items-center rounded-full liquid-glass-pill p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="h-8 w-8 rounded-full flex items-center justify-center text-espresso font-bold hover:bg-white/40 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold text-espresso">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="h-8 w-8 rounded-full flex items-center justify-center text-espresso font-bold hover:bg-white/40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                      Total Payable
                    </p>
                    <p className="font-serif text-3xl font-semibold text-espresso leading-none">
                      {formatINR(totalPrice)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons (true Liquid Glass pills) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={(e) => handleAddToBag(false, e.currentTarget)}
                  className={`liquid-glass-btn rounded-full py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.16em] active:scale-[0.97] transition-all cursor-pointer ${
                    mainQtyInCart > 0 ? "ring-2 ring-emerald-500/60" : ""
                  }`}
                >
                  {mainQtyInCart > 0
                    ? `✓ Added (${mainQtyInCart}) · Add More`
                    : "Add to Bag"}
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToBag(true)}
                  className="liquid-glass-btn-gold rounded-full py-3.5 px-6 text-xs font-bold uppercase tracking-[0.18em] active:scale-[0.97] transition-transform cursor-pointer"
                >
                  Book Slot Now →
                </button>
              </div>
            </LiquidGlassSurface>

            {/* What's Included Checklist */}
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[26px] p-5 sm:p-6">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-3.5">
                What&apos;s Included
              </p>
              <ul className="space-y-2.5">
                {item.included.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm text-espresso-soft">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-deep text-xs font-bold">
                      ✓
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-2xl bg-cream/80 border border-sand px-4 py-3 text-xs leading-relaxed text-muted">
                <strong className="text-espresso">Studio Note:</strong> {item.careNote}
              </p>
            </LiquidGlassSurface>

            {/* Expandable FAQs */}
            <div className="space-y-2.5">
              {item.faqs.map((faq, idx) => {
                const open = openFaqIndex === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl liquid-glass-surface overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(open ? null : idx)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-espresso">
                        {faq.q}
                      </span>
                      <span
                        className={`text-gold-deep text-lg font-light transition-transform duration-300 ${
                          open ? "rotate-45" : ""
                        }`}
                      >
                        +
                      </span>
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        open ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      <p className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-muted">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>

        {/* =========================================================
            SIMILAR PRODUCTS — Horizontal Smooth Scroll Bar Carousel
            ========================================================= */}
        <section
          aria-labelledby="similar-heading"
          className="mt-16 sm:mt-22 pt-12 border-t border-sand"
        >
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-deep mb-2.5">
                Curated For You
              </span>
              <h2
                id="similar-heading"
                className="font-serif text-3xl sm:text-5xl font-medium text-espresso leading-tight"
              >
                Similar <span className="italic text-gold-deep">Products & Services</span>
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollSimilar(-1)}
                aria-label="Scroll similar products left"
                className="flex h-10 w-10 items-center justify-center rounded-full liquid-glass-icon text-espresso hover:text-gold-deep active:scale-90 transition-all cursor-pointer"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => scrollSimilar(1)}
                aria-label="Scroll similar products right"
                className="flex h-10 w-10 items-center justify-center rounded-full liquid-glass-icon text-espresso hover:text-gold-deep active:scale-90 transition-all cursor-pointer"
              >
                ›
              </button>
            </div>
          </ScrollReveal>

          {/* Horizontal Scroll Container with Custom Luxury Gold Scrollbar */}
          <div
            ref={similarScrollRef}
            className="luxury-scroll flex gap-5 overflow-x-auto snap-x snap-mandatory pb-5 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {similarItems.map((sim) => {
              const simQty = getCartQty(sim.id);
              return (
              <article
                key={sim.id}
                className="group snap-start shrink-0 w-[78vw] sm:w-[300px] lg:w-[310px] flex flex-col overflow-hidden rounded-[26px] liquid-glass-surface liquid-glass-sheen transition-all duration-300 hover:-translate-y-1.5"
              >
                <Link
                  href={`/products/${sim.id}`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#16110E] block"
                >
                  <Image
                    src={sim.image}
                    alt={sim.name}
                    fill
                    sizes="320px"
                    className={`object-cover transition-transform duration-700 group-hover:scale-108 ${
                      sim.image.includes("/banner-") ? "object-right" : "object-center"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  {sim.badge && (
                    <span className="absolute left-3 top-3 rounded-full liquid-glass-dark px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white">
                      {sim.badge}
                    </span>
                  )}
                  <span className="absolute bottom-2.5 left-3.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#F0D7A2]">
                    {sim.categoryLabel}
                  </span>
                  {simQty > 0 && (
                    <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-gold/92 px-2 py-0.5 text-[9px] font-bold uppercase text-[#1C1714]">
                      ✓ In Bag ({simQty})
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${sim.id}`}
                      className="font-serif text-xl font-semibold text-espresso leading-snug hover:text-gold-deep transition-colors"
                    >
                      {sim.name}
                    </Link>
                    <span className="rounded-full liquid-glass-pill px-2.5 py-0.5 font-serif text-lg font-semibold text-gold-deep shrink-0">
                      {formatINR(sim.price)}
                    </span>
                  </div>
                  <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted mt-1">
                    {sim.durationOrSize}
                  </p>
                  <p className="mt-2 text-xs text-muted line-clamp-2 flex-1">
                    {sim.description}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      href={`/products/${sim.id}`}
                      className="liquid-glass-btn flex-1 text-center rounded-full py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-[0.15em] active:scale-95 transition-transform"
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        triggerFlyToCart(e.currentTarget, sim.image);
                        addToCart(sim);
                      }}
                      aria-label={simQty > 0 ? `${sim.name} in bag (${simQty})` : `Quick add ${sim.name}`}
                      className={`liquid-glass-btn-gold h-9 w-9 shrink-0 rounded-full text-sm font-bold flex items-center justify-center active:scale-90 transition-transform cursor-pointer ${
                        simQty > 0 ? "ring-2 ring-emerald-500/70" : ""
                      }`}
                    >
                      {simQty > 0 ? "✓" : "+"}
                    </button>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Floating Liquid Glass Quick-Book Bar */}
      <div className="fixed bottom-20 left-3.5 right-3.5 z-30 lg:hidden flex justify-center pointer-events-none">
        <div className="pointer-events-auto liquid-glass-dock flex w-full max-w-sm items-center justify-between gap-3 rounded-full px-4 py-2">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">
              {serviceMode === "home" ? "With Home Service" : "In-Studio"}
            </p>
            <p className="font-serif text-xl font-semibold text-espresso leading-none">
              {formatINR(totalPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleAddToBag(true)}
            className="liquid-glass-btn-gold rounded-full px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] active:scale-95 transition-transform cursor-pointer"
          >
            Book Slot →
          </button>
        </div>
      </div>
    </div>
  );
}
