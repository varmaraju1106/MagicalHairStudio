"use client";

import React from "react";

interface AnimatedIconProps {
  className?: string;
}

/**
 * 1. Hair Cutting — Articulated champagne-gold scissors snipping flowing hair strands
 * with falling cut ends and subtle gold sparkles.
 */
export function HairCuttingIcon({ className = "h-36 w-36" }: AnimatedIconProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      role="img"
      aria-label="Animated scissors cutting hair"
    >
      <defs>
        <linearGradient id="goldBlade" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6C994" />
          <stop offset="50%" stopColor="#C59B5F" />
          <stop offset="100%" stopColor="#8F6A35" />
        </linearGradient>
        <linearGradient id="espressoHair" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: "var(--icon-hair-top)" }} />
          <stop offset="100%" style={{ stopColor: "var(--icon-hair-bottom)" }} />
        </linearGradient>
      </defs>

      {/* Soft studio halo */}
      <circle cx="60" cy="60" r="49" style={{ fill: "var(--icon-disc)" }} />
      <circle
        cx="60"
        cy="60"
        r="49"
        stroke="#C59B5F"
        strokeWidth="1"
        strokeOpacity="0.35"
        strokeDasharray="4 4"
      />

      {/* Top flowing hair strands (stay anchored & sway softly) */}
      <g className="anim-hair-sway">
        <path
          d="M52 16C48 31 53 45 52 57"
          stroke="url(#espressoHair)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M60 14C56 30 62 43 60 57"
          stroke="url(#espressoHair)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M68 16C64 31 70 44 68 57"
          stroke="url(#espressoHair)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Golden highlight strand */}
        <path
          d="M63 18C61 30 65 42 63.5 54"
          stroke="#C59B5F"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Clipped hair ends falling away on each snip */}
      <g className="anim-hair-clip">
        <path
          d="M52 61C51 69 49 76 52 83"
          stroke="url(#espressoHair)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M60 61C60 70 62 77 59 86"
          stroke="url(#espressoHair)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </g>
      <g className="anim-hair-clip-delay">
        <path
          d="M68 61C69 69 72 76 69 83"
          stroke="url(#espressoHair)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M63 63C64 70 65 76 63 82"
          stroke="#C59B5F"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Animated scissor blades pivoting at (60, 58) */}
      <g className="anim-blade-top">
        <path
          d="M60 58L28 48C24 47 22 49 23 51L57 60Z"
          fill="url(#goldBlade)"
        />
        <path
          d="M60 58L82 47"
          stroke="url(#goldBlade)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="88"
          cy="44"
          r="7"
          stroke="url(#goldBlade)"
          strokeWidth="3"
          style={{ fill: "var(--icon-disc-inner)" }}
        />
        {/* Finger rest */}
        <path
          d="M95 41L101 38"
          stroke="url(#goldBlade)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      <g className="anim-blade-bottom">
        <path
          d="M60 58L28 68C24 69 22 67 23 65L57 56Z"
          fill="#8F6A35"
        />
        <path
          d="M60 58L82 69"
          stroke="url(#goldBlade)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="88"
          cy="72"
          r="7"
          stroke="url(#goldBlade)"
          strokeWidth="3"
          style={{ fill: "var(--icon-disc-inner)" }}
        />
      </g>

      {/* Center pivot screw */}
      <circle cx="60" cy="58" r="3.4" style={{ fill: "var(--icon-ink)" }} />
      <circle cx="60" cy="58" r="1.4" fill="#E6C994" />

      {/* Snip sparkles */}
      <g className="anim-snip-sparkle">
        <path
          d="M36 33L37.4 36.8L41.2 38.2L37.4 39.6L36 43.4L34.6 39.6L30.8 38.2L34.6 36.8Z"
          fill="#C59B5F"
        />
      </g>
      <g className="anim-snip-sparkle" style={{ animationDelay: "0.08s" }}>
        <path
          d="M44 74L45 76.5L47.5 77.5L45 78.5L44 81L43 78.5L40.5 77.5L43 76.5Z"
          fill="#E0BF87"
        />
      </g>
    </svg>
  );
}

/**
 * 2. Hair Solutions — Serum dropper releasing a golden elixir droplet onto a rippling
 * scalp/shine wave with rising micro-bubbles inside the frosted amber silhouette.
 */
export function HairSolutionIcon({ className = "h-36 w-36" }: AnimatedIconProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      role="img"
      aria-label="Animated serum dropper hair solution"
    >
      <defs>
        <linearGradient id="amberSerum" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6C994" />
          <stop offset="55%" stopColor="#C59B5F" />
          <stop offset="100%" stopColor="#855C2B" />
        </linearGradient>
        <linearGradient id="glassTint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#EDE5DC" stopOpacity="0.45" />
        </linearGradient>
        <clipPath id="dropperBottleClip">
          <rect x="44" y="54" width="32" height="36" rx="8" />
        </clipPath>
      </defs>

      {/* Soft studio halo */}
      <circle cx="60" cy="60" r="49" style={{ fill: "var(--icon-disc)" }} />
      <circle
        cx="60"
        cy="60"
        r="49"
        stroke="#C59B5F"
        strokeWidth="1"
        strokeOpacity="0.35"
        strokeDasharray="4 4"
      />

      {/* Rising bubbles in background aura */}
      <circle cx="34" cy="56" r="2.2" fill="#C59B5F" className="anim-bubble-1" />
      <circle cx="85" cy="48" r="2.8" fill="#E0BF87" className="anim-bubble-2" />
      <circle cx="79" cy="68" r="1.9" fill="#C59B5F" className="anim-bubble-3" />

      {/* Animated glass pipette dropper */}
      <g className="anim-dropper">
        {/* Rubber squeeze bulb */}
        <path
          d="M52 21C52 16 55.5 13 60 13C64.5 13 68 16 68 21V26H52V21Z"
          style={{ fill: "var(--icon-ink)" }}
        />
        {/* Brushed gold collar */}
        <rect x="48" y="25" width="24" height="6" rx="2" fill="url(#amberSerum)" />
        {/* Glass stem */}
        <path
          d="M56 31H64L62.2 44.5C61.8 46.2 61 47 60 47C59 47 58.2 46.2 57.8 44.5L56 31Z"
          fill="url(#glassTint)"
          style={{ stroke: "var(--icon-ink)" }}
          strokeWidth="1.6"
        />
        {/* Serum inside pipette */}
        <path
          d="M57.5 36H62.5L61.4 44.2C61.1 45 58.9 45 58.6 44.2L57.5 36Z"
          fill="url(#amberSerum)"
        />
      </g>

      {/* Falling golden elixir droplet */}
      <path
        d="M60 46C60 46 55 52.5 55 56C55 58.8 57.2 61 60 61C62.8 61 65 58.8 65 56C65 52.5 60 46 60 46Z"
        fill="url(#amberSerum)"
        className="anim-elixir-drop"
      />

      {/* Amber bottle vessel below receiving the drop */}
      <g>
        {/* Neck */}
        <rect
          x="52"
          y="80"
          width="16"
          height="5"
          rx="1.5"
          fill="#FAF8F5"
          stroke="#1C1714"
          strokeWidth="1.5"
          opacity="0"
        />
        {/* Wave ripples on surface where drop lands */}
        <ellipse
          cx="60"
          cy="89"
          rx="15"
          ry="4.2"
          stroke="#C59B5F"
          strokeWidth="1.8"
          className="anim-ripple-1"
        />
        <ellipse
          cx="60"
          cy="89"
          rx="20"
          ry="5.5"
          stroke="#855C2B"
          strokeWidth="1.2"
          className="anim-ripple-2"
        />

        {/* Sleek minimalist amber serum pool + botanical leaf arcs */}
        <path
          d="M36 90C44 84 52 84 60 89C68 94 76 94 84 89"
          style={{ stroke: "var(--icon-ink)" }}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M40 96C48 92 54 92 60 95.5C66 99 72 99 80 95.5"
          stroke="#C59B5F"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="anim-liquid-wave"
        />

        {/* Minimal botanical leaves flanking the ripple */}
        <path
          d="M42 84C33 82 28 75 29 67C37 68 43 75 42 84Z"
          style={{ fill: "var(--icon-leaf)", stroke: "var(--icon-ink)" }}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M78 84C87 82 92 75 91 67C83 68 77 75 78 84Z"
          style={{ fill: "var(--icon-leaf)" }}
          stroke="#C59B5F"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>

      {/* Center shimmering glow dot */}
      <circle cx="60" cy="89" r="3" fill="#C59B5F" opacity="0.85" />
    </svg>
  );
}

/**
 * 3. Custom Wigs — Sculpted travertine/gold stand with flowing wavy human hair wig
 * swaying in a gentle breeze with a luminous sheen sweep across the locks.
 */
export function LuxuryWigIcon({ className = "h-36 w-36" }: AnimatedIconProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      role="img"
      aria-label="Animated luxury wig flowing with sheen"
    >
      <defs>
        <linearGradient id="honeyWig" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6D4B34" />
          <stop offset="48%" stopColor="#3B2A20" />
          <stop offset="100%" stopColor="#1C1714" />
        </linearGradient>
        <linearGradient id="goldStand" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9C743D" />
          <stop offset="50%" stopColor="#E6C994" />
          <stop offset="100%" stopColor="#9C743D" />
        </linearGradient>
        <linearGradient id="sheenBand" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#E6C994" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id="wigShapeClip">
          <path d="M60 19C43 19 33 31 32 49C31 64 25 75 23 89C32 92 40 89 44 82C46 72 47 59 48 48C51 39 55 34 60 33C65 34 69 39 72 48C73 59 74 72 76 82C80 89 88 92 97 89C95 75 89 64 88 49C87 31 77 19 60 19Z" />
        </clipPath>
      </defs>

      {/* Soft studio halo */}
      <circle cx="60" cy="60" r="49" style={{ fill: "var(--icon-disc)" }} />
      <circle
        cx="60"
        cy="60"
        r="49"
        stroke="#C59B5F"
        strokeWidth="1"
        strokeOpacity="0.35"
        strokeDasharray="4 4"
      />

      {/* Sculpted mannequin stand neck & base */}
      <path d="M57 76H63V96H57V76Z" fill="url(#goldStand)" />
      <ellipse cx="60" cy="97" rx="18" ry="4.5" style={{ fill: "var(--icon-ink)" }} />
      <ellipse cx="60" cy="96" rx="15" ry="3.2" fill="url(#goldStand)" />

      {/* Minimal mannequin head form */}
      <path
        d="M46 49C46 39 52 33 60 33C68 33 74 39 74 49C74 62 67.5 76 60 76C52.5 76 46 62 46 49Z"
        style={{ fill: "var(--icon-head)", stroke: "var(--icon-ink)" }}
        strokeWidth="1.3"
      />

      {/* Left flowing wavy wig cascade */}
      <g className="anim-wig-left">
        <path
          d="M60 19C43 19 33 32 32 49C31 63 25 74 23 89C32 92 40 89 44 82C46 72 47 59 48 48C50 39 54 34 60 33V19Z"
          fill="url(#honeyWig)"
        />
        {/* Honey wave highlight strands */}
        <path
          d="M46 27C37 37 38 51 34 65C32 72 30 79 31 86"
          stroke="#C59B5F"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M52 24C44 35 44 49 41 64C39 72 37 78 39 84"
          stroke="#E6C994"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      {/* Right flowing wavy wig cascade */}
      <g className="anim-wig-right">
        <path
          d="M60 19C77 19 87 32 88 49C89 63 95 74 97 89C88 92 80 89 76 82C74 72 73 59 72 48C70 39 66 34 60 33V19Z"
          fill="url(#honeyWig)"
        />
        {/* Honey wave highlight strands */}
        <path
          d="M74 27C83 37 82 51 86 65C88 72 90 79 89 86"
          stroke="#C59B5F"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M68 24C76 35 76 49 79 64C81 72 83 78 81 84"
          stroke="#E6C994"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      {/* Invisible Swiss lace part line */}
      <path d="M60 19V33" stroke="#EDE5DC" strokeWidth="1.4" opacity="0.85" />

      {/* Glossy animated sheen sweep across the wig */}
      <g clipPath="url(#wigShapeClip)">
        <rect
          x="10"
          y="16"
          width="32"
          height="84"
          transform="skewX(-18)"
          fill="url(#sheenBand)"
          className="anim-wig-sheen"
        />
      </g>

      {/* Floating couture crown glint */}
      <g className="anim-crown-float">
        <path
          d="M60 9L61.2 12.2L64.4 13.4L61.2 14.6L60 17.8L58.8 14.6L55.6 13.4L58.8 12.2Z"
          fill="#C59B5F"
        />
      </g>
    </svg>
  );
}

/**
 * 4. Color & Gloss — Sweeping tint brush applying a luminous highlight stroke.
 */
export function ColorGlossIcon({ className = "h-16 w-16" }: AnimatedIconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" style={{ fill: "var(--icon-disc-inner)", stroke: "var(--icon-ring)" }} strokeWidth="1.2" />
      <path d="M16 42C24 34 36 33 48 40" stroke="#C59B5F" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M18 47C26 41 37 40 46 45" style={{ stroke: "var(--icon-ink)" }} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <g className="anim-brush-sweep">
        <rect x="30" y="13" width="4" height="17" rx="2" style={{ fill: "var(--icon-ink)" }} />
        <rect x="28" y="29" width="8" height="4" rx="1" fill="#C59B5F" />
        <path d="M26 33H38L36.5 41H27.5L26 33Z" fill="#C59B5F" />
      </g>
    </svg>
  );
}

/**
 * 5. Heat Styling — Flowing warm air ribbons emerging from a sleek dryer.
 */
export function HeatStylingIcon({ className = "h-16 w-16" }: AnimatedIconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" style={{ fill: "var(--icon-disc-inner)", stroke: "var(--icon-ring)" }} strokeWidth="1.2" />
      <path d="M15 24C15 20.5 18 18 21.5 18H33L36 22V28L33 32H21.5C18 32 15 29.5 15 26V24Z" style={{ fill: "var(--icon-ink)" }} />
      <path d="M23 32L20 46H25.5L28 32" style={{ fill: "var(--icon-ink)" }} />
      <rect x="35" y="21" width="3" height="8" rx="1" fill="#C59B5F" />
      {/* Animated airflow ribbons */}
      <path
        d="M41 21C45 19 49 23 53 20"
        stroke="#C59B5F"
        strokeWidth="2"
        strokeLinecap="round"
        className="anim-air-ribbon"
      />
      <path
        d="M41 27C46 25 49 30 54 27"
        stroke="#8F6A35"
        strokeWidth="2"
        strokeLinecap="round"
        className="anim-air-ribbon-delay"
      />
      <path
        d="M40 33C45 31 48 36 52 34"
        stroke="#C59B5F"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="anim-air-ribbon"
      />
    </svg>
  );
}

/**
 * 6. Scalp Spa — Botanical lotus dish with gentle rising steam waves.
 */
export function ScalpSpaIcon({ className = "h-16 w-16" }: AnimatedIconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" style={{ fill: "var(--icon-disc-inner)", stroke: "var(--icon-ring)" }} strokeWidth="1.2" />
      <path d="M27 28C25 24 29 21 27 17" stroke="#C59B5F" strokeWidth="1.8" strokeLinecap="round" className="anim-spa-steam-1" />
      <path d="M37 28C35 24 39 21 37 17" stroke="#C59B5F" strokeWidth="1.8" strokeLinecap="round" className="anim-spa-steam-2" />
      <path d="M32 45C27 42 25 35 32 30C39 35 37 42 32 45Z" fill="#C59B5F" opacity="0.85" />
      <path d="M32 45C24 46 18 42 17 35C24 35 29 39 32 45Z" style={{ fill: "var(--icon-ink)" }} />
      <path d="M32 45C40 46 46 42 47 35C40 35 35 39 32 45Z" style={{ fill: "var(--icon-ink)" }} />
    </svg>
  );
}
