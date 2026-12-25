"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/api";
import { useStudio } from "@/context/StudioContext";
import { LiquidGlassSurface } from "./LiquidGlassFilters";
import { HairCuttingIcon } from "./AnimatedServiceIcons";

type Step = "email" | "otp" | "success";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";
  const { isAuthenticated, isAuthReady, setAuthSession, pushToast } = useStudio();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [isNewUser, setIsNewUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeOtp, setShakeOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [welcomeName, setWelcomeName] = useState("");

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // If already logged in and visiting /login directly, navigate cleanly
  useEffect(() => {
    if (isAuthReady && isAuthenticated && step !== "success") {
      router.replace(redirectTo === "/checkout" ? "/checkout" : "/profile");
    }
  }, [isAuthReady, isAuthenticated, redirectTo, router, step]);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await authApi.sendOtp(cleaned);
      setIsNewUser(res.isNewUser);
      setOtpDigits(["", "", "", "", "", ""]);
      setStep("otp");
      setResendTimer(30);
      pushToast(
        "OTP Sent",
        `Check ${cleaned} (including spam) for your 6-digit code.`
      );
      window.setTimeout(() => inputRefs.current[0]?.focus(), 120);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (code: string) => {
    if (!/^\d{6}$/.test(code)) {
      setError("Please enter all 6 digits of your verification code.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await authApi.verifyOtp(email.trim().toLowerCase(), code);
      setAuthSession(res.token, res.user);
      setWelcomeName(res.user.fullName || res.user.email.split("@")[0]);
      setStep("success");
      pushToast(
        res.isNewUser ? "Welcome to Magical Hair Studio" : "Welcome Back",
        redirectTo === "/checkout" ? "Redirecting to checkout..." : "Redirecting to home..."
      );
      window.setTimeout(() => {
        router.push(redirectTo);
      }, 1300);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP code.");
      setShakeOtp(true);
      window.setTimeout(() => setShakeOtp(false), 500);
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    const val = raw.replace(/\D/g, "");
    if (!val) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }

    // Handle paste of full code into a single box
    if (val.length > 1) {
      const chars = val.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      inputRefs.current[focusIdx]?.focus();
      if (chars.length === 6) {
        verifyCode(next.join(""));
      }
      return;
    }

    const next = [...otpDigits];
    next[index] = val;
    setOtpDigits(next);
    setError(null);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    } else if (next.every((d) => d.length === 1)) {
      verifyCode(next.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center py-12 sm:py-16 px-4 sm:px-6 overflow-hidden bg-ivory text-espresso">
      {/* Ambient floating gold light orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-gold/20 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-gold-light/18 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.6s" }}
      />

      <div className="relative z-10 w-full max-w-5xl">
        <LiquidGlassSurface
          variant="light"
          interactive={false}
          className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[34px] shadow-[0_32px_80px_-20px_rgba(28,23,20,0.28)]"
        >
          {/* LEFT EDITORIAL VISUAL PANEL */}
          <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#16110E] text-[#FAF8F5] p-8 overflow-hidden">
            <Image
              src="/images/banner-wigs.jpg"
              alt="Magical Hair Studio"
              fill
              priority
              sizes="450px"
              className="object-cover object-center opacity-60 scale-105 animate-ken-burns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#120E0B]/95 via-[#120E0B]/55 to-[#120E0B]/35" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full liquid-glass-dark px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F0D7A2]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F0D7A2] animate-pulse" />
                Passwordless OTP Sign In
              </span>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center my-6">
              <div className="animate-float-gentle mb-3 drop-shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
                <HairCuttingIcon className="h-32 w-32" />
              </div>
              <h2 className="font-serif text-4xl font-medium leading-tight">
                Effortless Access,
                <span className="block italic text-[#F0D7A2] mt-1">
                  Magical Care
                </span>
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#FAF8F5]/78 max-w-xs">
                Sign in or create your account in seconds with a one-time email passcode. Save shipping addresses with live map coordinates and track every booking.
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.18em] text-[#FAF8F5]/65">
              <span>• MySQL Backed</span>
              <span>• Home +₹500</span>
              <span>• Secure OTP</span>
            </div>
          </div>

          {/* RIGHT INTERACTIVE EMAIL + OTP FORM PANEL */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            {redirectTo === "/checkout" && step !== "success" && (
              <div className="mb-5 inline-flex self-start items-center gap-2 rounded-full bg-gold/18 border border-gold/40 px-4 py-1.5 text-[11px] font-semibold text-gold-deep animate-hero-copy">
                <span>🛒</span>
                <span>Verify your email to continue directly to Checkout</span>
              </div>
            )}

            {/* Step Progress Dots */}
            <div className="flex items-center gap-2 mb-6">
              {(["email", "otp", "success"] as Step[]).map((s, idx) => {
                const active = s === step;
                const done =
                  (s === "email" && (step === "otp" || step === "success")) ||
                  (s === "otp" && step === "success");
                return (
                  <React.Fragment key={s}>
                    <span
                      className={`h-2 rounded-full transition-all duration-400 ${
                        active
                          ? "w-10 bg-gold"
                          : done
                          ? "w-6 bg-gold/60"
                          : "w-2 bg-sand"
                      }`}
                    />
                    {idx < 2 && <span className="sr-only">step</span>}
                  </React.Fragment>
                );
              })}
            </div>

            {/* STEP 1: EMAIL */}
            {step === "email" && (
              <form onSubmit={handleSendOtp} className="animate-hero-copy space-y-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep mb-2">
                    Login or Sign Up
                  </p>
                  <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-espresso leading-[1.06]">
                    Welcome to <span className="italic text-gold-deep">Magical</span>
                  </h1>
                  <p className="mt-2.5 text-sm text-muted leading-relaxed max-w-md">
                    Enter your email address below. We&apos;ll send a 6-digit verification OTP to sign you in or create your new studio profile automatically.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-espresso-soft mb-2"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-deep">
                      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="3" />
                        <polyline points="2,7 12,13 22,7" />
                      </svg>
                    </span>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                      }}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 pl-11 pr-4 py-3.5 text-sm text-espresso placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="liquid-glass-btn-gold w-full rounded-full py-4 text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-[#1C1714]/30 border-t-[#1C1714] animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Verification OTP</span>
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>

                <div className="pt-2 flex items-center justify-between text-xs text-muted">
                  <Link href="/" className="hover:text-espresso transition-colors">
                    ← Back to Home
                  </Link>
                  <span>No password needed</span>
                </div>
              </form>
            )}

            {/* STEP 2: 6-DIGIT OTP */}
            {step === "otp" && (
              <div className="animate-drawer-slide space-y-5">
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setError(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full liquid-glass-pill px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-espresso hover:text-gold-deep mb-4 cursor-pointer"
                  >
                    ← Change Email
                  </button>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep mb-1.5">
                    {isNewUser ? "Verify New Account" : "Welcome Back"}
                  </p>
                  <h1 className="font-serif text-4xl font-semibold text-espresso leading-tight">
                    Enter <span className="italic text-gold-deep">6-Digit OTP</span>
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    We sent a 6-digit code to{" "}
                    <strong className="text-espresso font-semibold">{email}</strong>.
                    Please check your inbox (and spam folder) and enter it below.
                  </p>
                </div>

                {/* 6 Animated Glass Digit Boxes */}
                <div
                  className={`grid grid-cols-6 gap-2 sm:gap-3 ${
                    shakeOtp ? "animate-otp-shake" : ""
                  }`}
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      aria-label={`OTP digit ${idx + 1}`}
                      className={`h-13 sm:h-15 w-full rounded-2xl border text-center font-serif text-2xl sm:text-3xl font-bold transition-all focus:outline-none ${
                        digit
                          ? "border-gold bg-gold/12 text-espresso shadow-[0_6px_20px_-6px_rgba(197,155,95,0.4)] scale-[1.03]"
                          : "border-sand bg-cream/65 dark:bg-black/35 text-espresso focus:border-gold focus:ring-2 focus:ring-gold/30"
                      }`}
                    />
                  ))}
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => verifyCode(otpDigits.join(""))}
                  className="liquid-glass-btn-gold w-full rounded-full py-4 text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-[#1C1714]/30 border-t-[#1C1714] animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify &amp; Continue →</span>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-muted pt-1">
                  <span>Didn&apos;t receive the code?</span>
                  {resendTimer > 0 ? (
                    <span className="font-semibold text-gold-deep">
                      Resend in {resendTimer}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendOtp()}
                      className="font-semibold text-gold-deep hover:text-espresso transition-colors cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: SUCCESS ANIMATION */}
            {step === "success" && (
              <div className="py-8 text-center animate-hero-copy">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full liquid-glass-btn-gold text-4xl font-bold animate-badge-pop mb-6">
                  ✓
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep mb-2">
                  Verified Successfully
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-espresso">
                  Welcome, <span className="italic text-gold-deep">{welcomeName}</span>
                </h1>
                <p className="mt-3 text-sm text-muted">
                  {redirectTo === "/checkout"
                    ? "Taking you to Checkout now..."
                    : "Taking you to the Home screen..."}
                </p>
              </div>
            )}
          </div>
        </LiquidGlassSurface>
      </div>
    </div>
  );
}
