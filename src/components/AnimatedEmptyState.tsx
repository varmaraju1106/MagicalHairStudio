"use client";

import React from "react";

interface AnimatedEmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  compact?: boolean;
}

/**
 * Animated Liquid Glass empty / offline state displayed whenever a live
 * backend API returns zero rows or the Node.js + MySQL server is offline.
 */
export function AnimatedEmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  compact = false,
}: AnimatedEmptyStateProps) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center text-center ${
        compact ? "py-8 px-4" : "py-14 px-6"
      }`}
    >
      {/* Pulsing concentric glass aura + floating sparkle icon */}
      <div className={`relative flex items-center justify-center ${compact ? "mb-4" : "mb-5"}`}>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full border border-gold/35 animate-ring-pulse ${
            compact ? "h-16 w-16" : "h-24 w-24"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full bg-gold/12 blur-md animate-pulse ${
            compact ? "h-14 w-14" : "h-20 w-20"
          }`}
        />
        <div
          className={`relative flex items-center justify-center rounded-full liquid-glass-pill text-gold-deep animate-float-gentle ${
            compact ? "h-12 w-12" : "h-16 w-16"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={compact ? "h-5 w-5" : "h-7 w-7"}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
        </div>
      </div>

      <h3
        className={`font-serif font-semibold text-espresso ${
          compact ? "text-xl" : "text-2xl sm:text-3xl"
        }`}
      >
        {title}
      </h3>
      <p
        className={`mt-1.5 text-muted leading-relaxed ${
          compact ? "text-xs max-w-xs" : "text-sm max-w-md"
        }`}
      >
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`liquid-glass-btn-gold rounded-full font-bold uppercase tracking-[0.16em] active:scale-95 transition-transform cursor-pointer ${
            compact ? "mt-4 px-4 py-2 text-[10px]" : "mt-6 px-6 py-2.5 text-[11px]"
          }`}
        >
          {actionLabel}
        </button>
      )}

      {actionLabel && !onAction && actionHref && (
        <a
          href={actionHref}
          className={`liquid-glass-btn-gold rounded-full font-bold uppercase tracking-[0.16em] active:scale-95 transition-transform ${
            compact ? "mt-4 px-4 py-2 text-[10px]" : "mt-6 px-6 py-2.5 text-[11px]"
          }`}
        >
          {actionLabel}
        </a>
      )}
    </div>
  );
}
