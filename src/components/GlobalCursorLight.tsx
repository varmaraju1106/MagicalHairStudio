"use client";

import React, { useEffect, useRef } from "react";

/**
 * Global ambient cursor-following light glow (desktop) & tactile touch light ripple (mobile).
 * - Uses requestAnimationFrame lerp + direct GPU transform: zero React re-renders, 60fps.
 * - Soft small bright blurred light moves smoothly across the entire website.
 * - Also drives --lg-x / --lg-y on any hovered .liquid-glass-sheen card/button.
 */
export function GlobalCursorLight() {
  const orbRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const tapLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const orb = orbRef.current;
    const core = coreRef.current;
    const tapLayer = tapLayerRef.current;
    if (!orb || !core || !tapLayer) return;

    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    // Desktop: smooth lerp small bright blurred cursor glow across entire website
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.32;
    let currX = targetX;
    let currY = targetY;
    let active = false;
    let rafId = 0;

    const animate = () => {
      currX += (targetX - currX) * 0.16;
      currY += (targetY - currY) * 0.16;
      orb.style.transform = `translate3d(${currX - 60}px, ${currY - 60}px, 0)`;
      core.style.transform = `translate3d(${currX - 19}px, ${currY - 19}px, 0)`;
      rafId = window.requestAnimationFrame(animate);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        orb.style.opacity = "1";
        core.style.opacity = "1";
      }

      // Dynamically update pointer-light coordinates on any hovered .liquid-glass-sheen element
      const el = (e.target as HTMLElement | null)?.closest?.(".liquid-glass-sheen") as HTMLElement | null;
      if (el) {
        const rect = el.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
        el.style.setProperty("--lg-x", `${x.toFixed(1)}%`);
        el.style.setProperty("--lg-y", `${y.toFixed(1)}%`);
      }
    };

    const onPointerLeave = () => {
      active = false;
      orb.style.opacity = "0";
      core.style.opacity = "0";
    };

    // Mobile & Desktop: subtle bright touch/click light burst ripple
    const onPointerDown = (e: PointerEvent) => {
      const ripple = document.createElement("span");
      ripple.className = "global-tap-ripple";
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      tapLayer.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 750);
    };

    if (!isTouch) {
      rafId = window.requestAnimationFrame(animate);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
    }
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {/* Small soft bright blurred ambient halo following cursor */}
      <div
        ref={orbRef}
        className="global-cursor-orb opacity-0 transition-opacity duration-500 will-change-transform"
      />
      {/* Crisp smaller luminous core for silky tactile depth */}
      <div
        ref={coreRef}
        className="global-cursor-core opacity-0 transition-opacity duration-500 will-change-transform"
      />
      {/* Subtle floating light aura for mobile/touch screens */}
      <div className="global-mobile-ambient sm:hidden" />
      {/* Tap / click light ripple layer */}
      <div ref={tapLayerRef} className="absolute inset-0" />
    </div>
  );
}
