"use client";

import React, { useState } from "react";
import {
  ANIMATED_SERVICES,
  EXTRA_SPECIALTIES,
  formatINR,
  type StudioCategory,
} from "@/data/studioData";
import { useStudio } from "@/context/StudioContext";
import {
  ColorGlossIcon,
  HairCuttingIcon,
  HairSolutionIcon,
  HeatStylingIcon,
  LuxuryWigIcon,
  ScalpSpaIcon,
} from "./AnimatedServiceIcons";
import { LiquidGlassSurface } from "./LiquidGlassFilters";
import { ScrollReveal } from "./ScrollReveal";

function renderPrimaryIcon(id: Exclude<StudioCategory, "all">, replayKey: number) {
  switch (id) {
    case "cutting":
      return <HairCuttingIcon key={`cutting-${replayKey}`} className="h-36 w-36 sm:h-40 sm:w-40" />;
    case "solutions":
      return <HairSolutionIcon key={`solutions-${replayKey}`} className="h-36 w-36 sm:h-40 sm:w-40" />;
    case "wigs":
      return <LuxuryWigIcon key={`wigs-${replayKey}`} className="h-36 w-36 sm:h-40 sm:w-40" />;
  }
}

function renderExtraIcon(id: "color" | "styling" | "spa") {
  switch (id) {
    case "color":
      return <ColorGlossIcon className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />;
    case "styling":
      return <HeatStylingIcon className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />;
    case "spa":
      return <ScalpSpaIcon className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />;
  }
}

export function ServiceIconsSection() {
  const { activeCategory, setActiveCategory } = useStudio();
  const [replayCounts, setReplayCounts] = useState<Record<string, number>>({});

  const replayAnimation = (id: string) => {
    setReplayCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative py-16 sm:py-22 lg:py-26 bg-ivory overflow-hidden"
    >
      {/* Subtle ambient warm gold refraction orbs behind Liquid Glass cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-28 h-80 w-80 rounded-full bg-gold/12 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-[#e5d5bf]/55 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.4s" }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading with Scroll Reveal */}
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-gold-deep mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              Studio Specialties
            </span>
            <h2
              id="services-heading"
              className="font-serif text-4xl sm:text-5xl font-medium tracking-[-0.01em] text-espresso leading-[1.06]"
            >
              Crafted in <span className="italic text-gold-deep">Motion</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted leading-relaxed">
            Interactive animated icons for hair cutting, scalp solutions, and custom wigs — tap any card on mobile or hover on desktop.
          </p>
        </ScrollReveal>

        {/* Mobile quick-jump animated category pills */}
        <div className="flex md:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4 snap-x">
          {ANIMATED_SERVICES.map((svc) => {
            const active = activeCategory === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => {
                  replayAnimation(svc.id);
                  setActiveCategory(svc.id);
                }}
                className={`snap-start shrink-0 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] active:scale-95 transition-all cursor-pointer ${
                  active
                    ? "bg-espresso text-gold-light shadow-md"
                    : "liquid-glass-pill text-espresso"
                }`}
              >
                {svc.title}
              </button>
            );
          })}
        </div>

        {/* 3 Hero Animated Icon Cards with Liquid Glass & Scroll Reveal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {ANIMATED_SERVICES.map((service, idx) => {
            const isSelected = activeCategory === service.id;
            const replayKey = replayCounts[service.id] ?? 0;

            return (
              <ScrollReveal key={service.id} delayMs={idx * 110} direction="up" className="h-full">
                <LiquidGlassSurface
                  variant="light"
                  interactive
                  className={`group flex h-full flex-col rounded-[28px] p-6 sm:p-7 transition-all duration-300 hover:-translate-y-2 active:scale-[0.985] ${
                    isSelected
                      ? "ring-1 ring-gold/70 shadow-[0_24px_60px_-14px_rgba(197,155,95,0.28)]"
                      : "hover:shadow-[0_28px_64px_-14px_rgba(28,23,20,0.16)]"
                  }`}
                >
                  {/* Top Liquid Glass badge + Replay icon */}
                  <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full liquid-glass-pill px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-espresso-soft">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
                      {service.accentLabel}
                    </span>

                    <button
                      type="button"
                      onClick={() => replayAnimation(service.id)}
                      title={`Replay ${service.title} animation`}
                      aria-label={`Replay ${service.title} animation`}
                      className="flex h-9 w-9 items-center justify-center rounded-full liquid-glass-icon text-espresso-soft hover:text-espresso hover:rotate-180 active:scale-90 transition-all duration-500 cursor-pointer"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.95"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                        <polyline points="3 3 3 8 8 8" />
                      </svg>
                    </button>
                  </div>

                  {/* Animated SVG Stage with Pulsing Liquid Glass Halo */}
                  <div
                    onClick={() => {
                      replayAnimation(service.id);
                      setActiveCategory(service.id);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        replayAnimation(service.id);
                        setActiveCategory(service.id);
                      }
                    }}
                    aria-label={`Play ${service.title} animation and filter catalog`}
                    className="relative z-10 flex items-center justify-center py-5 sm:py-6 cursor-pointer"
                  >
                    {/* Animated concentric ring glow */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute h-40 w-40 sm:h-44 sm:w-44 rounded-full border border-gold/35 animate-ring-pulse"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full bg-white/45 dark:bg-gold/12 blur-md"
                    />
                    <div className="relative animate-float-gentle transition-transform duration-500 group-hover:scale-108" style={{ animationDelay: `${idx * 0.6}s` }}>
                      {renderPrimaryIcon(service.id, replayKey)}
                    </div>
                  </div>

                  {/* Copy & Meta */}
                  <div className="relative z-10 mt-1 text-center flex-1 flex flex-col">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                      {service.subtitle}
                    </p>
                    <h3 className="font-serif text-3xl font-semibold text-espresso mt-1">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {service.description}
                    </p>

                    {/* Liquid Glass highlight pills */}
                    <ul className="mt-5 flex flex-wrap justify-center gap-2">
                      {service.highlights.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full liquid-glass-pill px-3 py-1 text-[10.5px] font-medium text-espresso-soft"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>

                    {/* Price + Liquid Glass CTA */}
                    <div className="mt-auto pt-6">
                      <div className="flex items-center justify-between border-t border-sand/80 pt-4 text-left">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                            From · {service.duration}
                          </p>
                          <p className="font-serif text-2xl font-semibold text-espresso leading-tight">
                            {formatINR(service.startingPrice)}
                          </p>
                        </div>

                        <a
                          href="#collection"
                          onClick={() => setActiveCategory(service.id)}
                          className="liquid-glass-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] hover:scale-[1.03] active:scale-95 transition-transform"
                        >
                          <span>Explore</span>
                          <span aria-hidden="true">→</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </LiquidGlassSurface>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bonus Animated Studio Specialties Strip inside Liquid Glass Bar */}
        <ScrollReveal delayMs={180} direction="scale" className="mt-10 sm:mt-12">
          <LiquidGlassSurface variant="light" interactive className="rounded-[28px] p-5 sm:p-6">
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-sand/80">
              {EXTRA_SPECIALTIES.map((item) => (
                <div
                  key={item.id}
                  className="group flex items-center gap-4 pt-4 first:pt-0 sm:pt-0 sm:px-5 first:sm:pl-2 last:sm:pr-2 active:scale-[0.98] transition-transform"
                >
                  <div className="rounded-full liquid-glass-icon p-1 transition-transform duration-300 group-hover:scale-108">
                    {renderExtraIcon(item.id)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl font-semibold text-espresso truncate">
                        {item.title}
                      </h3>
                      <span className="rounded-full liquid-glass-pill px-2.5 py-0.5 text-[11px] font-semibold text-gold-deep shrink-0">
                        {formatINR(item.price)}
                      </span>
                    </div>
                    <p className="text-xs text-muted leading-snug mt-0.5">
                      {item.caption}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-espresso-soft/75 mt-1">
                      {item.duration}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </LiquidGlassSurface>
        </ScrollReveal>
      </div>
    </section>
  );
}
