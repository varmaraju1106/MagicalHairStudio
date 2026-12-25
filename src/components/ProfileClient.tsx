"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ordersApi,
  profileApi,
  type OrderRecord,
  type UserAddress,
} from "@/lib/api";
import { formatINR } from "@/data/studioData";
import { useStudio } from "@/context/StudioContext";
import { LiquidGlassSurface } from "./LiquidGlassFilters";
import { ScrollReveal } from "./ScrollReveal";

type ProfileTab = "details" | "addresses" | "orders";

const HAIR_TYPES = ["Straight", "Wavy", "Curly", "Coily", "Color Treated"];
const ADDRESS_LABELS = ["Home", "Work", "Studio", "Other"];

interface PlaceResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export function ProfileClient() {
  const router = useRouter();
  const { user, token, isAuthenticated, isAuthReady, setUser, logout, pushToast } =
    useStudio();

  const [tab, setTab] = useState<ProfileTab>("details");
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  // Profile fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [hairType, setHairType] = useState("");
  const [notes, setNotes] = useState("");

  // Address + Map Geolocation form fields
  const [label, setLabel] = useState("Home");
  const [recipientName, setRecipientName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [latitude, setLatitude] = useState<string>("17.4326");
  const [longitude, setLongitude] = useState<string>("78.4071");
  const [isDefault, setIsDefault] = useState(true);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  const [searchingPlace, setSearchingPlace] = useState(false);

  const loadProfileData = useCallback(async () => {
    if (!token) return;
    setLoadingProfile(true);
    setApiError(null);
    try {
      const [profRes, ordersRes] = await Promise.all([
        profileApi.get(token),
        ordersApi.list(token),
      ]);
      const u = profRes.user;
      setUser(u);
      setFullName(u.fullName ?? "");
      setPhone(u.phone ?? "");
      setGender(u.gender ?? "");
      setDateOfBirth(u.dateOfBirth ?? "");
      setHairType(u.hairType ?? "");
      setNotes(u.notes ?? "");
      setRecipientName(u.fullName ?? "");
      setAddrPhone(u.phone ?? "");
      setAddresses(profRes.addresses);
      setOrders(ordersRes.orders);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Could not load profile from server."
      );
    } finally {
      setLoadingProfile(false);
    }
  }, [token, setUser]);

  useEffect(() => {
    if (isAuthReady && token) {
      const raf = window.requestAnimationFrame(() => {
        loadProfileData();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isAuthReady, token, loadProfileData]);

  // Reverse-geocode latitude & longitude -> full shipping address using OpenStreetMap Nominatim (no API key required)
  const reverseGeocode = useCallback(
    async (latNum: number, lngNum: number) => {
      setGeoStatus("Fetching address from coordinates...");
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
            latNum
          )}&lon=${encodeURIComponent(lngNum)}`
        );
        const data = (await res.json()) as {
          display_name?: string;
          address?: {
            road?: string;
            suburb?: string;
            neighbourhood?: string;
            city?: string;
            town?: string;
            village?: string;
            state?: string;
            postcode?: string;
          };
        };
        const a = data.address || {};
        const line = [a.road, a.neighbourhood, a.suburb].filter(Boolean).join(", ");
        setAddressLine(line || data.display_name?.split(",").slice(0, 3).join(", ") || "");
        setCity(a.city || a.town || a.village || "");
        setStateName(a.state || "");
        setPincode(a.postcode || "");
        setGeoStatus(`Location resolved (${latNum.toFixed(5)}, ${lngNum.toFixed(5)})`);
        pushToast("Address Fetched", "Map coordinates converted to shipping address.");
      } catch {
        setGeoStatus(
          `Coordinates captured (${latNum.toFixed(5)}, ${lngNum.toFixed(5)}) — please type street address.`
        );
      }
    },
    [pushToast]
  );

  // Detect live browser GPS geolocation
  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    setGeoStatus("Requesting GPS coordinates...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLatitude(lat.toFixed(6));
        setLongitude(lng.toFixed(6));
        await reverseGeocode(lat, lng);
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        setGeoStatus(
          err.message || "Permission denied. Allow location access or search manually."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Search place/area via OpenStreetMap Nominatim
  const handlePlaceSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearchingPlace(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=4&q=${encodeURIComponent(
          q
        )}`
      );
      const list = (await res.json()) as PlaceResult[];
      setSearchResults(Array.isArray(list) ? list : []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearchingPlace(false);
    }
  };

  const selectPlace = async (p: PlaceResult) => {
    const lat = Number(p.lat);
    const lng = Number(p.lon);
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
    setSearchResults([]);
    setSearchQuery(p.display_name.split(",").slice(0, 2).join(", "));
    await reverseGeocode(lat, lng);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingProfile(true);
    setApiError(null);
    try {
      const res = await profileApi.update(token, {
        fullName,
        phone,
        gender,
        dateOfBirth,
        hairType,
        notes,
      });
      setUser(res.user);
      pushToast("Profile Saved", "Your details are updated in MySQL.");
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!addressLine.trim()) {
      pushToast("Missing Address", "Enter or detect your street address first.");
      return;
    }
    setSavingAddress(true);
    setApiError(null);
    try {
      await profileApi.addAddress(token, {
        label,
        recipientName: recipientName || fullName || null,
        phone: addrPhone || phone || null,
        addressLine: addressLine.trim(),
        landmark: landmark.trim() || null,
        city: city.trim() || null,
        state: stateName.trim() || null,
        pincode: pincode.trim() || null,
        country: "India",
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        isDefault,
      });
      pushToast("Shipping Address Saved", `${label} saved with map coordinates.`);
      setAddressLine("");
      setLandmark("");
      await loadProfileData();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to save address.");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!token) return;
    try {
      await profileApi.deleteAddress(token, id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      pushToast("Address Deleted");
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to delete address.");
    }
  };

  const handleSetDefault = async (id: number) => {
    if (!token) return;
    try {
      await profileApi.setDefaultAddress(token, id);
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === id }))
      );
      pushToast("Default Address Updated");
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to update default.");
    }
  };

  const handleLogout = () => {
    logout();
    pushToast("Signed Out", "You have logged out safely.");
    router.push("/");
  };

  // Logged-out guard view
  if (isAuthReady && !isAuthenticated) {
    return (
      <div className="py-20 sm:py-28 px-4 bg-ivory text-espresso">
        <div className="mx-auto max-w-md text-center">
          <LiquidGlassSurface variant="light" interactive={false} className="rounded-[32px] p-8 sm:p-10">
            <h1 className="font-serif text-4xl font-semibold text-espresso">
              Sign In Required
            </h1>
            <p className="mt-3 text-sm text-muted leading-relaxed">
              Verify your email with a quick 6-digit OTP to manage your profile details, shipping addresses, map location, and booking history.
            </p>
            <Link
              href="/login?redirect=/profile"
              className="liquid-glass-btn-gold mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em]"
            >
              <span>Login with Email OTP</span>
              <span aria-hidden="true">→</span>
            </Link>
          </LiquidGlassSurface>
        </div>
      </div>
    );
  }

  const parsedLat = Number(latitude);
  const parsedLng = Number(longitude);
  const hasValidCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);
  const delta = 0.008;
  const osmEmbedUrl = hasValidCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${parsedLng - delta}%2C${parsedLat - delta}%2C${parsedLng + delta}%2C${parsedLat + delta}&layer=mapnik&marker=${parsedLat}%2C${parsedLng}`
    : "";

  const avatarLetter = (user?.fullName || user?.email || "M")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="relative bg-ivory text-espresso overflow-hidden pb-28 lg:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-gold/16 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-72 h-96 w-96 rounded-full bg-gold-light/14 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.4s" }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10">
        {/* Profile Header Card */}
        <ScrollReveal>
          <LiquidGlassSurface
            variant="light"
            interactive={false}
            className="rounded-[30px] p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-7"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full liquid-glass-btn-gold font-serif text-3xl font-bold">
                {avatarLetter}
              </div>
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  Verified Member · Email OTP
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso truncate">
                  {user?.fullName || "Magical Studio Guest"}
                </h1>
                <p className="text-xs text-muted truncate">{user?.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/#collection"
                className="liquid-glass-pill rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-espresso hover:text-gold-deep transition-colors"
              >
                Explore Studio
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="liquid-glass-btn rounded-full px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] active:scale-95 transition-transform cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </LiquidGlassSurface>
        </ScrollReveal>

        {apiError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200"
          >
            {apiError}
          </div>
        )}

        {/* Animated Tab Bar */}
        <div className="inline-flex overflow-x-auto no-scrollbar gap-1.5 rounded-full liquid-glass-surface p-1.5 mb-7 max-w-full">
          {(
            [
              { id: "details", label: "Profile Details" },
              { id: "addresses", label: `Shipping & Map (${addresses.length})` },
              { id: "orders", label: `Bookings (${orders.length})` },
            ] as { id: ProfileTab; label: string }[]
          ).map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] transition-all cursor-pointer ${
                  active
                    ? "liquid-glass-btn-gold"
                    : "text-espresso-soft hover:text-espresso"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PERSONAL DETAILS */}
        {tab === "details" && (
          <ScrollReveal>
            <LiquidGlassSurface
              variant="light"
              interactive={false}
              className="rounded-[28px] p-6 sm:p-8 max-w-3xl"
            >
              <h2 className="font-serif text-3xl font-semibold text-espresso mb-1">
                Personal Details
              </h2>
              <p className="text-xs text-muted mb-6">
                {loadingProfile
                  ? "Syncing with MySQL..."
                  : "Saved dynamically to your MySQL profile for instant checkout auto-fill."}
              </p>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                    >
                      <option value="">Select</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-2">
                    Hair Type
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {HAIR_TYPES.map((ht) => {
                      const active = hairType === ht;
                      return (
                        <button
                          key={ht}
                          type="button"
                          onClick={() => setHairType(ht)}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? "liquid-glass-btn-gold"
                              : "liquid-glass-pill text-espresso"
                          }`}
                        >
                          {ht}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5">
                    Hair Goals / Styling Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Allergies, preferred parting, favorite stylist..."
                    className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="liquid-glass-btn-gold rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] active:scale-95 transition-transform cursor-pointer disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Profile Details"}
                </button>
              </form>
            </LiquidGlassSurface>
          </ScrollReveal>
        )}

        {/* TAB 2: SHIPPING ADDRESSES + LIVE MAP GEOLOCATION */}
        {tab === "addresses" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* LEFT: Add New Address with GPS Coordinates & Live Map */}
            <LiquidGlassSurface
              variant="light"
              interactive={false}
              className="lg:col-span-7 rounded-[28px] p-5 sm:p-7 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl font-semibold text-espresso leading-tight">
                    Add Shipping Address
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Use GPS geolocation or search to pin exact coordinates and auto-fill your address.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={detectCurrentLocation}
                  disabled={geoLoading}
                  className="liquid-glass-btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] active:scale-95 transition-transform cursor-pointer disabled:opacity-60"
                >
                  <span className={geoLoading ? "animate-ping" : ""}>◎</span>
                  <span>{geoLoading ? "Locating..." : "Use My Location"}</span>
                </button>
              </div>

              {/* Search Area / Landmark via OpenStreetMap Nominatim */}
              <div className="relative">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handlePlaceSearch();
                      }
                    }}
                    placeholder="Search area, street or landmark (e.g. Jubilee Hills Hyderabad)"
                    className="flex-1 rounded-full border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-xs sm:text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handlePlaceSearch}
                    disabled={searchingPlace}
                    className="liquid-glass-btn rounded-full px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    {searchingPlace ? "..." : "Find"}
                  </button>
                </div>

                {searchResults.length > 0 && (
                  <ul className="mt-2 rounded-2xl liquid-glass-dropdown divide-y divide-sand/60 overflow-hidden z-20">
                    {searchResults.map((r) => (
                      <li key={r.place_id}>
                        <button
                          type="button"
                          onClick={() => selectPlace(r)}
                          className="w-full text-left px-4 py-2.5 text-xs text-espresso hover:bg-gold/15 transition-colors cursor-pointer"
                        >
                          {r.display_name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Live Embedded Map Preview pinned to exact coordinates */}
              {hasValidCoords && (
                <div className="overflow-hidden rounded-2xl border border-sand shadow-inner">
                  <iframe
                    title="Selected Shipping Map Location"
                    src={osmEmbedUrl}
                    className="w-full h-56 sm:h-64 border-0"
                    loading="lazy"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-cream/80 px-4 py-2 text-[11px]">
                    <span className="font-mono text-espresso-soft">
                      Lat: {parsedLat.toFixed(6)} · Lng: {parsedLng.toFixed(6)}
                    </span>
                    <a
                      href={`https://www.google.com/maps?q=${parsedLat},${parsedLng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-gold-deep hover:underline"
                    >
                      Open in Google Maps ↗
                    </a>
                  </div>
                </div>
              )}

              {geoStatus && (
                <p className="text-xs font-medium text-gold-deep">{geoStatus}</p>
              )}

              {/* Coordinates fine-tune + Address Form */}
              <form onSubmit={handleSaveAddress} className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {ADDRESS_LABELS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLabel(l)}
                      className={`rounded-full px-4 py-1.5 text-[11px] font-semibold cursor-pointer ${
                        label === l ? "liquid-glass-btn-gold" : "liquid-glass-pill text-espresso"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      className="w-full rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs font-mono text-espresso focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      className="w-full rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs font-mono text-espresso focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (hasValidCoords) reverseGeocode(parsedLat, parsedLng);
                      }}
                      className="liquid-glass-btn w-full rounded-xl py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                    >
                      Get Address
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Recipient Name"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Delivery Phone"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Flat / House No., Street *"
                    className="sm:col-span-2 rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark (Optional)"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="State"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-espresso-soft cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="accent-[#C59B5F] h-4 w-4"
                  />
                  <span>Set as default shipping &amp; home-service address</span>
                </label>

                <button
                  type="submit"
                  disabled={savingAddress}
                  className="liquid-glass-btn-gold w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em] active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
                >
                  {savingAddress ? "Saving Address..." : "Save Shipping Address & Coordinates"}
                </button>
              </form>
            </LiquidGlassSurface>

            {/* RIGHT: Saved Addresses List */}
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-espresso px-1">
                Saved Addresses ({addresses.length})
              </h3>
              {addresses.length === 0 ? (
                <LiquidGlassSurface variant="light" interactive={false} className="rounded-3xl p-6 text-center text-sm text-muted">
                  No shipping addresses saved yet. Detect your location on the left and save your first address!
                </LiquidGlassSurface>
              ) : (
                addresses.map((addr) => (
                  <LiquidGlassSurface
                    key={addr.id}
                    variant="light"
                    interactive
                    className={`liquid-glass-sheen rounded-3xl p-5 space-y-2 ${
                      addr.isDefault ? "ring-1 ring-gold/60" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full liquid-glass-pill px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-deep">
                        {addr.label} {addr.isDefault ? "· Default" : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-xs text-muted hover:text-red-500 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-espresso">
                      {addr.recipientName || fullName || "Studio Guest"}
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                      {addr.addressLine}
                      {addr.landmark ? `, ${addr.landmark}` : ""}
                      {addr.city ? `, ${addr.city}` : ""}
                      {addr.state ? `, ${addr.state}` : ""}
                      {addr.pincode ? ` - ${addr.pincode}` : ""}
                    </p>
                    {addr.latitude !== null && addr.longitude !== null && (
                      <div className="flex items-center justify-between pt-1 text-[10.5px]">
                        <span className="font-mono text-espresso-soft">
                          {addr.latitude.toFixed(4)}, {addr.longitude.toFixed(4)}
                        </span>
                        <a
                          href={`https://www.google.com/maps?q=${addr.latitude},${addr.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gold-deep font-semibold hover:underline"
                        >
                          Map ↗
                        </a>
                      </div>
                    )}
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr.id)}
                        className="mt-1 text-[11px] font-semibold text-gold-deep hover:underline cursor-pointer"
                      >
                        Set as default
                      </button>
                    )}
                  </LiquidGlassSurface>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS & BOOKINGS */}
        {tab === "orders" && (
          <div className="space-y-4 max-w-4xl">
            {orders.length === 0 ? (
              <LiquidGlassSurface variant="light" interactive={false} className="rounded-3xl p-8 text-center">
                <p className="font-serif text-2xl text-espresso">No bookings yet</p>
                <p className="text-sm text-muted mt-1">
                  Your confirmed studio visits and home service orders will appear here.
                </p>
                <Link
                  href="/#collection"
                  className="liquid-glass-btn-gold mt-5 inline-flex rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.16em]"
                >
                  Browse Collection
                </Link>
              </LiquidGlassSurface>
            ) : (
              orders.map((order) => (
                <LiquidGlassSurface
                  key={order.id}
                  variant="light"
                  interactive={false}
                  className="rounded-3xl p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/70 pb-3">
                    <div>
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                        {order.orderRef} · {order.status}
                      </span>
                      <p className="text-xs text-muted mt-0.5">
                        {new Date(order.createdAt).toLocaleString("en-IN")} · {order.paymentMethod}
                      </p>
                    </div>
                    <span className="font-serif text-2xl font-semibold text-espresso">
                      {formatINR(order.totalAmount)}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-espresso-soft">
                    {order.items.map((it) => (
                      <li key={it.id} className="flex items-center justify-between gap-2">
                        <span>
                          {it.quantity}× {it.productName}{" "}
                          <span className="text-muted">
                            ({it.serviceMode === "home" ? "Home +₹500" : "In-Studio"}
                            {it.bookingTime ? ` · ${it.bookingTime}` : ""})
                          </span>
                        </span>
                        <span className="font-semibold">
                          {formatINR((it.unitPrice + it.homeServiceFee) * it.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </LiquidGlassSurface>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
