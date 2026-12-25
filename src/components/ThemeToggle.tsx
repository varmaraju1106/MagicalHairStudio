"use client";

import React from "react";
import { useStudio } from "@/context/StudioContext";

interface ThemeToggleProps {
  compact?: boolean;
}

/**
 * Rich animated Sun ↔ Moon sliding Liquid Glass theme switcher.
 * Smoothly slides a luminous celestial orb across a frosted capsule track:
 * - Light mode: radiant golden Sun with rotating rays & floating warm clouds
 * - Dark mode: glowing crescent Moon with craters & twinkling micro-stars
 */
export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useStudio();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
      className={`group relative inline-flex shrink-0 items-center rounded-full p-1 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 cursor-pointer overflow-hidden ${
        compact ? "h-9 w-[66px]" : "h-10 w-[76px]"
      } ${isDark ? "theme-track-dark" : "theme-track-light"}`}
    >
      {/* Background sky scene — subtle animated clouds in Light mode */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-all duration-500 ${
          isDark ? "opacity-0 translate-y-2 scale-90" : "opacity-100 translate-y-0 scale-100"
        }`}
      >
        <span className="absolute right-2.5 top-2 h-2 w-4 rounded-full bg-white/85 blur-[0.3px] animate-cloud-drift" />
        <span className="absolute right-4 bottom-2 h-1.5 w-3 rounded-full bg-white/65 blur-[0.3px] animate-cloud-drift-delay" />
        <span className="absolute right-2 bottom-2.5 h-1 w-1 rounded-full bg-amber-200/90" />
      </span>

      {/* Background night sky — twinkling micro-stars in Dark mode */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-all duration-500 ${
          isDark ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-2 scale-90"
        }`}
      >
        <span className="absolute left-2.5 top-2 h-1 w-1 rounded-full bg-[#F5E3B8] animate-star-twinkle" />
        <span className="absolute left-4.5 top-4.5 h-1.5 w-1.5 rounded-full bg-white animate-star-twinkle-delay" />
        <span className="absolute left-3 bottom-2 h-0.5 w-0.5 rounded-full bg-sky-200 animate-star-twinkle" />
        <svg
          viewBox="0 0 12 12"
          className="absolute left-5.5 top-1.5 h-2.5 w-2.5 text-[#F6DF9F] animate-star-twinkle-delay"
          fill="currentColor"
        >
          <path d="M6 0L7.2 4.2L11.4 5.4L7.2 6.6L6 10.8L4.8 6.6L0.6 5.4L4.8 4.2Z" />
        </svg>
      </span>

      {/* Sliding Liquid Glass Celestial Orb (Sun <-> Moon) */}
      <span
        className={`relative z-10 flex items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
          compact ? "h-7 w-7" : "h-8 w-8"
        } ${
          isDark
            ? compact
              ? "translate-x-[30px] theme-orb-moon"
              : "translate-x-[36px] theme-orb-moon"
            : "translate-x-0 theme-orb-sun"
        }`}
      >
        {/* Sun Icon */}
        <svg
          viewBox="0 0 24 24"
          className={`absolute h-[17px] w-[17px] text-[#7A4B00] transition-all duration-500 ${
            isDark
              ? "scale-0 rotate-180 opacity-0"
              : "scale-100 rotate-0 opacity-100 group-hover:rotate-45"
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4.2" fill="#FFF3C4" />
          <g className="animate-sun-rays" style={{ transformOrigin: "12px 12px" }}>
            <line x1="12" y1="2.2" x2="12" y2="4.4" />
            <line x1="12" y1="19.6" x2="12" y2="21.8" />
            <line x1="2.2" y1="12" x2="4.4" y2="12" />
            <line x1="19.6" y1="12" x2="21.8" y2="12" />
            <line x1="5.1" y1="5.1" x2="6.7" y2="6.7" />
            <line x1="17.3" y1="17.3" x2="18.9" y2="18.9" />
            <line x1="18.9" y1="5.1" x2="17.3" y2="6.7" />
            <line x1="6.7" y1="17.3" x2="5.1" y2="18.9" />
          </g>
        </svg>

        {/* Moon Icon */}
        <svg
          viewBox="0 0 24 24"
          className={`absolute h-[16px] w-[16px] text-[#FAF0D7] transition-all duration-500 ${
            isDark
              ? "scale-100 rotate-0 opacity-100 group-hover:-rotate-12"
              : "scale-0 -rotate-180 opacity-0"
          }`}
          fill="currentColor"
        >
          <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z" />
          <circle cx="14.5" cy="9.5" r="1" fill="#8998BA" opacity="0.45" />
          <circle cx="17" cy="12" r="0.7" fill="#8998BA" opacity="0.4" />
        </svg>
      </span>
    </button>
  );
}
