"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/api";
import { LiquidGlassSurface } from "./LiquidGlassFilters";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";

export function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@magicalhairstudio.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const existing = window.localStorage.getItem("mhs-admin-token");
    if (existing) {
      adminApi
        .me(existing)
        .then(() => router.replace("/admin"))
        .catch(() => window.localStorage.removeItem("mhs-admin-token"));
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.login(email.trim(), password);
      window.localStorage.setItem("mhs-admin-token", res.token);
      window.localStorage.setItem("mhs-admin-user", JSON.stringify(res.admin));
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 bg-ivory text-espresso overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-gold/20 blur-3xl animate-float-gentle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-gold-light/18 blur-3xl animate-float-gentle"
        style={{ animationDelay: "1.4s" }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="flex items-center justify-between mb-6 px-1">
          <BrandLogo />
          <ThemeToggle compact />
        </div>

        <LiquidGlassSurface
          variant="light"
          interactive={false}
          className="rounded-[32px] p-7 sm:p-9 space-y-6"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full liquid-glass-pill px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              Restricted Access
            </span>
            <h1 className="font-serif text-4xl font-semibold text-espresso leading-tight">
              Admin <span className="italic text-gold-deep">Console</span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
              Sign in with your backend administrator credentials to manage categories, masters, products, orders, fulfillment, and analytics.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso-soft mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
              />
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
              className="liquid-glass-btn-gold w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.2em] active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to Admin →"}
            </button>
          </form>

          <div className="pt-2 border-t border-sand/70 flex items-center justify-between text-xs text-muted">
            <Link href="/" className="hover:text-espresso transition-colors">
              ← Storefront
            </Link>
            <span>Node + MySQL Auth</span>
          </div>
        </LiquidGlassSurface>
      </div>
    </div>
  );
}
