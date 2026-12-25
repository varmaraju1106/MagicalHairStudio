"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HOME_SERVICE_FEE, formatINR } from "@/data/studioData";
import { ordersApi, profileApi } from "@/lib/api";
import { useStudio } from "@/context/StudioContext";
import { LiquidGlassSurface } from "./LiquidGlassFilters";
import { ScrollReveal } from "./ScrollReveal";

type PaymentMethod = "upi" | "card" | "studio";

interface ConfirmedOrder {
  refId: string;
  customerName: string;
  phone: string;
  email: string;
  paymentLabel: string;
  total: number;
  hasHomeService: boolean;
  address: string;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
}[] = [
  { id: "upi", title: "UPI / QR Pay", subtitle: "GPay, PhonePe, Paytm" },
  { id: "card", title: "Card Payment", subtitle: "Visa, Mastercard, RuPay" },
  { id: "studio", title: "Pay at Studio", subtitle: "Cash or tap upon arrival" },
];

export function CheckoutClient() {
  const {
    user,
    token,
    isAuthenticated,
    cart,
    cartCount,
    updateQuantity,
    removeFromCart,
    toggleItemServiceMode,
    completeCheckout,
  } = useStudio();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [cityPincode, setCityPincode] = useState("");
  const [coords, setCoords] = useState<{ lat: number | null; lng: number | null }>({
    lat: null,
    lng: null,
  });
  const [submitting, setSubmitting] = useState(false);

  // Auto-fill customer details & default shipping address from MySQL profile when logged in
  useEffect(() => {
    if (!token) return;
    let active = true;
    profileApi
      .get(token)
      .then((res) => {
        if (!active) return;
        const u = res.user;
        setFullName((prev) => prev || u.fullName || "");
        setPhone((prev) => prev || u.phone || "");
        setEmail((prev) => prev || u.email || "");
        const def = res.addresses.find((a) => a.isDefault) || res.addresses[0];
        if (def) {
          setAddress((prev) => prev || [def.addressLine, def.landmark].filter(Boolean).join(", "));
          setCityPincode((prev) => prev || [def.city, def.pincode].filter(Boolean).join(" "));
          setCoords({ lat: def.latitude, lng: def.longitude });
        }
      })
      .catch(() => {
        // Fallback to cached user info when backend is offline
        if (user) {
          setFullName((prev) => prev || user.fullName || "");
          setPhone((prev) => prev || user.phone || "");
          setEmail((prev) => prev || user.email || "");
        }
      });
    return () => {
      active = false;
    };
  }, [token, user]);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("");
  const [cardLast4, setCardLast4] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  const hasHomeService = useMemo(
    () => cart.some((item) => item.serviceMode === "home"),
    [cart]
  );

  const baseSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const homeServiceTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.homeServiceFee * item.quantity, 0),
    [cart]
  );

  const discount = useMemo(
    () => (promoApplied === "MAGICAL20" ? Math.round(baseSubtotal * 0.2) : 0),
    [promoApplied, baseSubtotal]
  );

  const grandTotal = Math.max(0, baseSubtotal + homeServiceTotal - discount);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError("Enter a promo code (try MAGICAL20).");
      return;
    }
    if (code === "MAGICAL20") {
      setPromoApplied("MAGICAL20");
      setPromoError(null);
    } else {
      setPromoApplied(null);
      setPromoError("Invalid code. Try MAGICAL20 for 20% off.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setFormError("Please enter your full name and phone number to confirm your booking.");
      return;
    }
    if (hasHomeService && !address.trim()) {
      setFormError("Please enter your doorstep address for Home Service (+₹500).");
      return;
    }
    setFormError(null);

    const paymentLabel =
      PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.title ?? "Pay at Studio";

    const fullAddr = `${address.trim()}${cityPincode.trim() ? `, ${cityPincode.trim()}` : ""}`;
    let serverRefId: string | undefined;

    if (isAuthenticated && token) {
      setSubmitting(true);
      try {
        const res = await ordersApi.create(token, {
          customerName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          shippingAddress: hasHomeService ? fullAddr : undefined,
          latitude: hasHomeService ? coords.lat : null,
          longitude: hasHomeService ? coords.lng : null,
          notes: notes.trim() || undefined,
          paymentMethod: paymentLabel,
          promoCode: promoApplied,
          items: cart.map((item) => ({
            id: item.id,
            name: item.name,
            image: item.image,
            quantity: item.quantity,
            price: item.price,
            serviceMode: item.serviceMode,
            bookingDate: item.bookingDate,
            bookingTime: item.bookingTime,
            stylist: item.stylist,
          })),
        });
        serverRefId = res.order.orderRef;
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : "Could not save order to backend database."
        );
        setSubmitting(false);
        return;
      } finally {
        setSubmitting(false);
      }
    }

    const refId = completeCheckout({
      customerName: fullName.trim(),
      total: grandTotal,
      itemCount: cartCount,
      paymentLabel,
      hasHomeService,
      orderRef: serverRefId,
    });

    setConfirmed({
      refId,
      customerName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      paymentLabel,
      total: grandTotal,
      hasHomeService,
      address: fullAddr,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 1. Confirmed Order Receipt Screen
  if (confirmed) {
    return (
      <div className="relative py-16 sm:py-24 bg-ivory text-espresso overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-10 h-96 w-96 rounded-full bg-gold/18 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-2xl px-4 sm:px-6">
          <LiquidGlassSurface
            variant="light"
            interactive={false}
            className="rounded-[32px] p-7 sm:p-10 text-center"
          >
            <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full liquid-glass-btn-gold text-3xl font-bold mb-6 animate-badge-pop">
              ✓
            </div>

            <span className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Booking Confirmed · {confirmed.refId}
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-espresso mt-4 leading-tight">
              Thank you, <span className="italic text-gold-deep">{confirmed.customerName}</span>
            </h1>

            <p className="mt-3 text-sm sm:text-[15px] text-muted max-w-md mx-auto leading-relaxed">
              Your Magical Hair Studio reservation has been received. A live confirmation update has also been added to your notification bell.
            </p>

            <div className="mt-7 rounded-2xl border border-sand/80 bg-cream/60 p-5 text-left space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Reference ID</span>
                <span className="font-semibold text-espresso">{confirmed.refId}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Phone</span>
                <span className="font-medium text-espresso">{confirmed.phone}</span>
              </div>
              {confirmed.email && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted">Email</span>
                  <span className="font-medium text-espresso truncate">{confirmed.email}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Service Mode</span>
                <span className="font-semibold text-gold-deep">
                  {confirmed.hasHomeService ? "Home Service (+₹500)" : "In-Studio Visit"}
                </span>
              </div>
              {confirmed.hasHomeService && confirmed.address && (
                <div className="flex items-start justify-between gap-3">
                  <span className="text-muted shrink-0">Address</span>
                  <span className="font-medium text-espresso text-right">
                    {confirmed.address}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Payment Method</span>
                <span className="font-medium text-espresso">{confirmed.paymentLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-sand/70 pt-3 mt-2">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  Total Payable
                </span>
                <span className="font-serif text-3xl font-semibold text-espresso">
                  {formatINR(confirmed.total)}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/#home"
                className="liquid-glass-btn-gold w-full sm:w-auto rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] active:scale-95 transition-transform"
              >
                Back to Home
              </Link>
              <Link
                href="/#collection"
                className="liquid-glass-btn w-full sm:w-auto rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] active:scale-95 transition-transform"
              >
                Continue Browsing
              </Link>
            </div>
          </LiquidGlassSurface>
        </div>
      </div>
    );
  }

  // 2. Empty Cart Screen
  if (cart.length === 0) {
    return (
      <div className="py-20 sm:py-28 bg-ivory text-espresso">
        <div className="mx-auto max-w-lg px-4 text-center">
          <LiquidGlassSurface
            variant="light"
            interactive={false}
            className="rounded-[30px] p-8 sm:p-10"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full liquid-glass-pill text-gold-deep mb-5">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h1 className="font-serif text-4xl font-semibold text-espresso">
              Your bag is empty
            </h1>
            <p className="mt-2.5 text-sm text-muted leading-relaxed">
              Add a precision cut, scalp solution, or custom wig to your bag before checking out.
            </p>
            <Link
              href="/#collection"
              className="liquid-glass-btn-gold mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] active:scale-95 transition-transform"
            >
              <span>Explore Collection</span>
              <span aria-hidden="true">→</span>
            </Link>
          </LiquidGlassSurface>
        </div>
      </div>
    );
  }

  // 3. Full Checkout Experience
  return (
    <div className="relative bg-ivory text-espresso overflow-hidden pb-28 lg:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-gold/16 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-80 h-96 w-96 rounded-full bg-gold-light/14 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.4s" }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10">
        {/* Progress Steps & Back */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/#collection"
            className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso hover:text-gold-deep active:scale-95 transition-all"
          >
            <span aria-hidden="true">←</span>
            <span>Continue Shopping</span>
          </Link>

          <div className="inline-flex items-center gap-2.5 rounded-full liquid-glass-pill px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em]">
            <span className="text-muted">1. Bag</span>
            <span className="text-gold">›</span>
            <span className="text-gold-deep">2. Checkout</span>
            <span className="text-muted/50">›</span>
            <span className="text-muted/70">3. Confirmed</span>
          </div>
        </div>

        <ScrollReveal className="mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep mb-2">
            Secure Studio Reservation
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso leading-tight">
            Complete Your <span className="italic text-gold-deep">Checkout</span>
          </h1>
        </ScrollReveal>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Customer Details, Address & Payment */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Contact Details */}
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-sand/70">
                <span className="flex h-7 w-7 items-center justify-center rounded-full liquid-glass-btn-gold text-xs font-bold">
                  1
                </span>
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Contact Information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="chk-email" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all"
                  />
                </div>
              </div>
            </LiquidGlassSurface>

            {/* Step 2: Doorstep Address (highlighted when Home Service +₹500 is active) */}
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sand/70">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full liquid-glass-btn-gold text-xs font-bold">
                    2
                  </span>
                  <h2 className="font-serif text-2xl font-semibold text-espresso">
                    {hasHomeService ? "Home Service Address" : "Studio Notes & Preferences"}
                  </h2>
                </div>
                {hasHomeService && (
                  <span className="rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                    Doorstep +{formatINR(HOME_SERVICE_FEE)} Active
                  </span>
                )}
              </div>

              {hasHomeService && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-hero-copy">
                  <div className="sm:col-span-2">
                    <label htmlFor="chk-address" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                      Street Address & Flat No. *
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      required={hasHomeService}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat 4B, Lotus Residency, Jubilee Hills"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-pin" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                      City / Pincode
                    </label>
                    <input
                      id="chk-pin"
                      type="text"
                      value={cityPincode}
                      onChange={(e) => setCityPincode(e.target.value)}
                      placeholder="500033"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="chk-notes" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                  Stylist Notes (Optional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Hair sensitivity, parking instructions, preferred parting side..."
                  className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 transition-all resize-none"
                />
              </div>
            </LiquidGlassSurface>

            {/* Step 3: Payment Method */}
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-sand/70">
                <span className="flex h-7 w-7 items-center justify-center rounded-full liquid-glass-btn-gold text-xs font-bold">
                  3
                </span>
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Payment Method
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`rounded-2xl p-4 text-left transition-all active:scale-[0.97] cursor-pointer ${
                        active
                          ? "liquid-glass-btn-gold ring-1 ring-gold/60"
                          : "liquid-glass-pill text-espresso hover:border-gold/60"
                      }`}
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.12em]">
                        {opt.title}
                      </p>
                      <p className={`text-[11px] mt-1 ${active ? "opacity-85" : "text-muted"}`}>
                        {opt.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === "upi" && (
                <div className="animate-hero-copy">
                  <label htmlFor="chk-upi" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                    UPI ID (Demo)
                  </label>
                  <input
                    id="chk-upi"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                  />
                </div>
              )}

              {paymentMethod === "card" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-hero-copy">
                  <input
                    type="text"
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value)}
                    placeholder="Card Number (demo)"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                  />
                  <input
                    type="text"
                    placeholder="MM / YY · CVV (demo)"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                  />
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {formError}
                </p>
              )}
            </LiquidGlassSurface>
          </div>

          {/* RIGHT: Sticky Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-sand/70 pb-3.5">
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Order Summary
                </h2>
                <span className="rounded-full liquid-glass-pill px-3 py-1 text-[11px] font-semibold text-gold-deep">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </span>
              </div>

              {/* Cart Items List */}
              <ul className="space-y-4 max-h-80 overflow-y-auto pr-1 luxury-scroll">
                {cart.map((item) => (
                  <li key={item.cartKey} className="flex gap-3 pb-4 border-b border-sand/50 last:border-b-0 last:pb-0">
                    <div className="relative h-20 w-18 shrink-0 overflow-hidden rounded-xl border border-sand bg-[#16110E]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="72px"
                        className={`object-cover ${
                          item.image.includes("/banner-") ? "object-right" : "object-center"
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold text-espresso leading-tight truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="text-muted hover:text-espresso text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>

                      {item.bookingDate && item.bookingTime && (
                        <p className="text-[10.5px] text-muted mt-0.5">
                          {item.bookingDate} · {item.bookingTime}
                        </p>
                      )}

                      {/* Toggle Home Service (+₹500) directly inside Checkout */}
                      <button
                        type="button"
                        onClick={() => toggleItemServiceMode(item.cartKey)}
                        className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                          item.serviceMode === "home"
                            ? "bg-gold/25 text-gold-deep border border-gold/40"
                            : "bg-cream border border-sand text-espresso-soft hover:border-gold"
                        }`}
                      >
                        {item.serviceMode === "home"
                          ? `Home Service (+${formatINR(HOME_SERVICE_FEE)}) · Switch`
                          : `In-Studio · Add Home +₹${HOME_SERVICE_FEE}`}
                      </button>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full liquid-glass-pill">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, -1)}
                            className="h-6 w-6 flex items-center justify-center text-xs text-espresso cursor-pointer"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center text-[11px] font-semibold text-espresso">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, 1)}
                            className="h-6 w-6 flex items-center justify-center text-xs text-espresso cursor-pointer"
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

              {/* Promo Code */}
              <div className="border-t border-sand/70 pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (MAGICAL20)"
                    className="flex-1 rounded-full border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2 text-xs text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="liquid-glass-btn rounded-full px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] active:scale-95 transition-transform cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoApplied && (
                  <p className="text-[11px] font-semibold text-gold-deep mt-1.5 px-2">
                    ✓ Code {promoApplied} applied — 20% off base services!
                  </p>
                )}
                {promoError && (
                  <p className="text-[11px] text-red-600 dark:text-red-300 mt-1.5 px-2">
                    {promoError}
                  </p>
                )}
              </div>

              {/* Price Totals */}
              <div className="space-y-2 border-t border-sand/70 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Items Subtotal</span>
                  <span className="font-medium text-espresso">{formatINR(baseSubtotal)}</span>
                </div>
                {homeServiceTotal > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-gold-deep font-medium">Home Service Fee</span>
                    <span className="font-semibold text-gold-deep">
                      +{formatINR(homeServiceTotal)}
                    </span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      Promo ({promoApplied})
                    </span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      −{formatINR(discount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-sand/70 pt-3 mt-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                    Grand Total
                  </span>
                  <span className="font-serif text-3xl font-semibold text-espresso">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="liquid-glass-btn-gold w-full rounded-full py-4 text-xs font-bold uppercase tracking-[0.2em] active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Confirming Booking..." : `Place Order · ${formatINR(grandTotal)}`}
              </button>
              <p className="text-center text-[10.5px] text-muted">
                Demo checkout — no real payment is charged.
              </p>
            </LiquidGlassSurface>
          </div>
        </form>
      </div>
    </div>
  );
}
