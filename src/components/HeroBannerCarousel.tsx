"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BANNER_SLIDES } from "@/data/studioData";
import { useStudio } from "@/context/StudioContext";

const AUTOPLAY_MS = 6000;

export function HeroBannerCarousel() {
  const { setActiveCategory } = useStudio();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(nextSlide, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, nextSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 42) {
      if (delta < 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <section
      id="home"
      aria-label="Featured Studio Banners"
      className="relative w-full bg-[#16110E] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative h-[510px] sm:h-[540px] lg:h-[610px] xl:h-[650px] w-full">
        {BANNER_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <article
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Full-bleed editorial banner photo with subtle motion */}
              <div className={`absolute inset-0 ${isActive ? "animate-ken-burns" : ""}`}>
                <Image
                  src={slide.image}
                  alt={slide.imageAlt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-[76%_center] sm:object-right"
                />
              </div>

              {/* Layered editorial scrims for crisp readability on mobile & desktop */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#17120F]/92 via-[#17120F]/68 to-[#17120F]/18" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17120F]/82 via-transparent to-[#17120F]/15 sm:hidden" />

              {/* Editorial Content with Staggered Entrance Animations */}
              <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end sm:justify-center px-5 pb-20 pt-10 sm:px-20 lg:px-24 sm:pb-14">
                <div key={`${slide.id}-${isActive}`} className="max-w-xl">
                  {/* Liquid Glass Badge */}
                  <div
                    style={{ animationDelay: "60ms" }}
                    className={`inline-flex items-center gap-2.5 rounded-full liquid-glass-dark px-4 py-1.5 mb-5 ${
                      isActive ? "animate-hero-copy" : ""
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-pulse" />
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#F0D7A2]">
                      {slide.badge}
                    </span>
                  </div>

                  <p
                    style={{ animationDelay: "130ms" }}
                    className={`text-xs sm:text-[13px] font-medium uppercase tracking-[0.26em] text-[#FAF8F5]/82 mb-2 ${
                      isActive ? "animate-hero-copy" : ""
                    }`}
                  >
                    {slide.eyebrow}
                  </p>

                  <h1
                    style={{ animationDelay: "200ms" }}
                    className={`font-serif text-[42px] leading-[1.03] sm:text-[58px] lg:text-[68px] font-medium text-[#FAF8F5] tracking-[-0.01em] ${
                      isActive ? "animate-hero-copy" : ""
                    }`}
                  >
                    {slide.title}
                    <span className="block italic text-[#F0D7A2] mt-1">
                      {slide.highlight}
                    </span>
                  </h1>

                  <p
                    style={{ animationDelay: "270ms" }}
                    className={`mt-4 sm:mt-5 max-w-md text-[13.5px] sm:text-[15px] leading-relaxed text-[#FAF8F5]/86 ${
                      isActive ? "animate-hero-copy" : ""
                    }`}
                  >
                    {slide.description}
                  </p>

                  <div
                    style={{ animationDelay: "340ms" }}
                    className={`mt-6 sm:mt-8 flex flex-wrap items-center gap-3 ${
                      isActive ? "animate-hero-copy" : ""
                    }`}
                  >
                    <a
                      href="#services"
                      onClick={() => setActiveCategory(slide.ctaCategory)}
                      className="liquid-glass-btn-gold inline-flex items-center gap-2.5 rounded-full px-6 sm:px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] hover:scale-[1.03] active:scale-95 transition-transform"
                    >
                      <span>{slide.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                    <a
                      href="#collection"
                      onClick={() => setActiveCategory(slide.ctaCategory)}
                      className="liquid-glass-dark liquid-glass-btn inline-flex items-center rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5] hover:text-[#F0D7A2] active:scale-95 transition-all"
                    >
                      {slide.secondaryLabel}
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {/* Floating ambient light orb accent on desktop/mobile */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-[12%] h-64 w-64 rounded-full bg-gold/14 blur-3xl animate-float-gentle z-10"
        />

        {/* Liquid Glass Prev / Next Arrows — cleanly anchored far left & far right */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous banner"
          className="hidden sm:flex absolute left-4 lg:left-7 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full liquid-glass-dark text-[#FAF8F5] hover:text-[#F0D7A2] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next banner"
          className="hidden sm:flex absolute right-4 lg:right-7 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full liquid-glass-dark text-[#FAF8F5] hover:text-[#F0D7A2] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Bottom Liquid Glass Slide Controls Bar */}
        <div className="absolute bottom-5 left-0 right-0 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 rounded-full liquid-glass-dark px-4 py-2" role="tablist" aria-label="Banner slides">
            {BANNER_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show banner ${idx + 1}: ${slide.highlight}`}
                  onClick={() => setActiveIndex(idx)}
                  className="group relative h-3 cursor-pointer flex items-center"
                >
                  <span
                    className={`relative block h-[3px] overflow-hidden rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-12 sm:w-18 bg-ivory/30"
                        : "w-5 sm:w-7 bg-ivory/30 group-hover:bg-ivory/65"
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${activeIndex}-${isPaused}`}
                        className={`block h-full w-full bg-gold-light ${
                          isPaused ? "" : "animate-banner-progress"
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex sm:hidden items-center gap-2">
            {/* Mobile compact prev/next glass buttons */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="flex h-8 w-8 items-center justify-center rounded-full liquid-glass-dark text-[#FAF8F5] active:scale-90 transition-transform cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-8 w-8 items-center justify-center rounded-full liquid-glass-dark text-[#FAF8F5] active:scale-90 transition-transform cursor-pointer"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
