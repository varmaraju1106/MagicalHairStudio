"use client";

import React, { useCallback, useRef } from "react";

/**
 * Global SVG optical displacement filter bank inspired by ybouane/liquidglass
 * (https://liquid-glass.ybouane.com/). Uses multi-channel RGB displacement for
 * genuine chromatic aberration along curved lens edges + specular bevel lighting.
 * Falls back gracefully to multi-layer CSS backdrop-filter in non-Chromium browsers.
 */
export function LiquidGlassFilters() {
  return (
    <svg
      width="0"
      height="0"
      className="fixed top-0 left-0 pointer-events-none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* High-refraction Liquid Glass Lens with Chromatic Aberration (Navbar & Hero Pills) */}
        <filter
          id="liquid-glass-lens"
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.015"
            numOctaves="2"
            seed="4"
            result="warp"
          />
          <feGaussianBlur in="warp" stdDeviation="3.2" result="softWarp" />

          {/* Red channel shifted slightly outward */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="softWarp"
            scale="24"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="red"
          />

          {/* Green channel baseline */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="softWarp"
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="green"
          />

          {/* Blue channel shifted slightly inward for prism edge fringe */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="softWarp"
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blue"
          />

          <feBlend in="red" in2="green" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue" mode="screen" result="chromatic" />

          <feSpecularLighting
            in="softWarp"
            surfaceScale="3.2"
            specularConstant="0.85"
            specularExponent="32"
            lightingColor="#fffaf0"
            result="spec"
          >
            <fePointLight x="140" y="-60" z="220" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specMask" />
          <feBlend in="chromatic" in2="specMask" mode="screen" />
        </filter>

        {/* Subtle refraction for compact glass buttons & pills */}
        <filter
          id="liquid-glass-subtle"
          x="-8%"
          y="-8%"
          width="116%"
          height="116%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.011 0.019"
            numOctaves="2"
            seed="9"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2.4" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

interface LiquidGlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "light" | "dark" | "pill" | "dropdown" | "icon";
  interactive?: boolean;
  children: React.ReactNode;
}

/**
 * Reusable Liquid Glass container with optical translucency, curved inner rim,
 * chromatic prism edge border, and pointer-tracking caustic sheen.
 */
export function LiquidGlassSurface({
  variant = "light",
  interactive = true,
  className = "",
  onPointerMove,
  onPointerLeave,
  children,
  ...rest
}: LiquidGlassSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (interactive && ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
        ref.current.style.setProperty("--lg-x", `${x.toFixed(1)}%`);
        ref.current.style.setProperty("--lg-y", `${y.toFixed(1)}%`);
      }
      onPointerMove?.(e);
    },
    [interactive, onPointerMove]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (interactive && ref.current) {
        ref.current.style.setProperty("--lg-x", "50%");
        ref.current.style.setProperty("--lg-y", "0%");
      }
      onPointerLeave?.(e);
    },
    [interactive, onPointerLeave]
  );

  const variantClass = {
    light: "liquid-glass-surface",
    dark: "liquid-glass-dark",
    pill: "liquid-glass-pill",
    dropdown: "liquid-glass-dropdown",
    icon: "liquid-glass-icon",
  }[variant];

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`${variantClass} ${interactive ? "liquid-glass-sheen" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
