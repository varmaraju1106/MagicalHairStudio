"use client";

import React, { useEffect, useRef, useState } from "react";
import { DEFAULT_NAV_SETTINGS, useStudio } from "@/context/StudioContext";

interface NavbarSettingsMenuProps {
  isScrolled: boolean;
}

const BLUR_PRESETS = [
  { label: "Clear", value: 0 },
  { label: "Soft", value: 12 },
  { label: "Glass", value: 28 },
  { label: "Heavy", value: 44 },
];

const TEXT_COLOR_SWATCHES: { label: string; value: string; swatch: string }[] = [
  { label: "Auto", value: "auto", swatch: "linear-gradient(135deg, #1C1714 50%, #F6F0E6 50%)" },
  { label: "Espresso", value: "#1C1714", swatch: "#1C1714" },
  { label: "White", value: "#FFFFFF", swatch: "#FFFFFF" },
  { label: "Gold", value: "#D4AA6A", swatch: "#D4AA6A" },
  { label: "Rose", value: "#B76E79", swatch: "#B76E79" },
  { label: "Navy", value: "#1E3A5F", swatch: "#1E3A5F" },
  { label: "Emerald", value: "#1F5E4B", swatch: "#1F5E4B" },
];

/**
 * Clean 3-dots (⋮) navbar settings menu allowing live customization of:
 * - Navbar Blur intensity (0–48px)
 * - Background Tint opacity (0–50%, default 0% pure transparent)
 * - Navbar Text color (Auto, luxury swatches, or custom hex picker)
 * Automatically persisted in localStorage via StudioContext.
 */
export function NavbarSettingsMenu({ isScrolled }: NavbarSettingsMenuProps) {
  const { theme, navSettings, updateNavSettings, resetNavSettings } = useStudio();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const isDark = theme === "dark";
  const previewBg =
    navSettings.tintOpacity > 0
      ? isDark
        ? `rgba(14, 12, 11, ${(navSettings.tintOpacity / 100).toFixed(2)})`
        : `rgba(255, 253, 249, ${(navSettings.tintOpacity / 100).toFixed(2)})`
      : "transparent";
  const previewText =
    navSettings.textColor === "auto"
      ? isDark
        ? "#F6F0E6"
        : "#1C1714"
      : navSettings.textColor;

  const isDefault =
    navSettings.blurPx === DEFAULT_NAV_SETTINGS.blurPx &&
    navSettings.tintOpacity === DEFAULT_NAV_SETTINGS.tintOpacity &&
    navSettings.textColor === DEFAULT_NAV_SETTINGS.textColor;

  return (
    <div className="relative" ref={menuRef}>
      {/* 3-Dots Settings Icon Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Customize navbar blur and text color"
        aria-expanded={isOpen}
        title="Navbar Settings"
        className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 active:scale-92 cursor-pointer ${
          isOpen
            ? "bg-gold/25 border border-gold/60 text-gold-deep"
            : isScrolled
            ? "liquid-glass-icon hover:scale-105"
            : "border border-transparent hover:border-sand hover:bg-cream"
        }`}
        style={
          !isOpen && navSettings.textColor !== "auto"
            ? { color: navSettings.textColor }
            : undefined
        }
      >
        <svg
          viewBox="0 0 24 24"
          className={`h-[19px] w-[19px] transition-transform duration-300 ${
            isOpen ? "rotate-90" : ""
          }`}
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="12" cy="5.5" r="1.9" />
          <circle cx="12" cy="12" r="1.9" />
          <circle cx="12" cy="18.5" r="1.9" />
        </svg>
      </button>

      {/* Live Customizer Popover */}
      {isOpen && (
        <div
          role="region"
          aria-label="Navbar Appearance Settings"
          className="animate-mega-in fixed sm:absolute left-3.5 right-3.5 sm:left-auto sm:right-0 top-[76px] sm:top-13 sm:w-[330px] rounded-3xl liquid-glass-dropdown overflow-hidden z-50 text-espresso"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-sand/70 px-5 py-3.5">
            <div>
              <p className="font-serif text-xl font-semibold text-espresso leading-none">
                Navbar Style
              </p>
              <p className="text-[11px] text-muted mt-1">
                Customize blur &amp; text color live
              </p>
            </div>
            {!isDefault && (
              <button
                type="button"
                onClick={resetNavSettings}
                className="rounded-full liquid-glass-pill px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-deep hover:text-espresso transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="p-5 space-y-5">
            {/* Live Mini Preview Strip */}
            <div className="relative h-14 overflow-hidden rounded-2xl border border-sand/80">
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center gap-3 text-sm font-serif font-bold tracking-wider select-none"
                style={{
                  background: isDark
                    ? "linear-gradient(120deg, #1b1512 0%, #3d2c1e 50%, #141210 100%)"
                    : "linear-gradient(120deg, #f3e4cf 0%, #c59b5f 50%, #faf4ec 100%)",
                  color: isDark ? "#f0d7a2" : "#1c1714",
                }}
              >
                <span>Magical</span>
                <span>•</span>
                <span>Crafted in Motion</span>
              </div>
              <div
                className="relative z-10 flex h-full items-center justify-between px-4 text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{
                  backgroundColor: previewBg,
                  WebkitBackdropFilter: `blur(${navSettings.blurPx}px) saturate(150%)`,
                  backdropFilter: `blur(${navSettings.blurPx}px) saturate(150%)`,
                  color: previewText,
                }}
              >
                <span>Logo</span>
                <span>Home</span>
                <span>Shop</span>
                <span className="rounded-full border border-current/30 px-2 py-0.5 text-[9px]">
                  {navSettings.blurPx}px
                </span>
              </div>
            </div>

            {/* 1. Blur Intensity Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="nav-blur-range"
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep"
                >
                  Blur Effect
                </label>
                <span className="rounded-full liquid-glass-pill px-2.5 py-0.5 text-[11px] font-bold text-espresso">
                  {navSettings.blurPx}px
                </span>
              </div>

              <input
                id="nav-blur-range"
                type="range"
                min={0}
                max={48}
                step={2}
                value={navSettings.blurPx}
                onChange={(e) =>
                  updateNavSettings({ blurPx: Number(e.target.value) })
                }
                className="nav-range-slider w-full cursor-pointer"
              />

              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {BLUR_PRESETS.map((preset) => {
                  const active = navSettings.blurPx === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => updateNavSettings({ blurPx: preset.value })}
                      className={`rounded-full py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition-all active:scale-95 cursor-pointer ${
                        active
                          ? "liquid-glass-btn-gold"
                          : "liquid-glass-pill text-espresso-soft hover:text-espresso"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Background Tint Opacity Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="nav-tint-range"
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep"
                >
                  Background Tint
                </label>
                <span className="rounded-full liquid-glass-pill px-2.5 py-0.5 text-[11px] font-bold text-espresso">
                  {navSettings.tintOpacity}%
                </span>
              </div>
              <input
                id="nav-tint-range"
                type="range"
                min={0}
                max={50}
                step={5}
                value={navSettings.tintOpacity}
                onChange={(e) =>
                  updateNavSettings({ tintOpacity: Number(e.target.value) })
                }
                className="nav-range-slider w-full cursor-pointer"
              />
            </div>

            {/* 3. Navbar Text Color Swatches + Custom Color Picker */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                  Navbar Text Color
                </span>
                <span className="text-[10.5px] font-mono text-muted uppercase">
                  {navSettings.textColor === "auto"
                    ? "Auto"
                    : navSettings.textColor}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {TEXT_COLOR_SWATCHES.map((sw) => {
                  const active =
                    navSettings.textColor.toLowerCase() ===
                    sw.value.toLowerCase();
                  return (
                    <button
                      key={sw.value}
                      type="button"
                      onClick={() =>
                        updateNavSettings({ textColor: sw.value })
                      }
                      title={sw.label}
                      aria-label={`Set navbar text color to ${sw.label}`}
                      className={`relative h-8 w-8 rounded-full border transition-all active:scale-90 cursor-pointer ${
                        active
                          ? "scale-110 border-gold ring-2 ring-gold/45"
                          : "border-sand hover:scale-105"
                      }`}
                      style={{ background: sw.swatch }}
                    >
                      {active && sw.value !== "auto" && (
                        <span
                          className="absolute inset-0 flex items-center justify-center text-[11px] font-bold"
                          style={{
                            color:
                              sw.value.toLowerCase() === "#ffffff" ||
                              sw.value.toLowerCase() === "#d4aa6a"
                                ? "#1C1714"
                                : "#FFFFFF",
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Custom Hex Color Picker */}
                <label
                  title="Pick custom color"
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-gold/70 bg-cream/70 text-[10px] font-bold text-espresso cursor-pointer hover:scale-105 transition-transform overflow-hidden"
                >
                  <span>+</span>
                  <input
                    type="color"
                    aria-label="Custom navbar text color picker"
                    value={
                      navSettings.textColor === "auto"
                        ? isDark
                          ? "#F6F0E6"
                          : "#1C1714"
                        : navSettings.textColor
                    }
                    onChange={(e) =>
                      updateNavSettings({ textColor: e.target.value })
                    }
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
