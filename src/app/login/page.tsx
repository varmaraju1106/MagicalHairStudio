import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileGlassDock } from "@/components/MobileGlassDock";
import { LoginClient } from "@/components/LoginClient";

export const metadata: Metadata = {
  title: "Login with Email OTP — Magical Hair Studio",
  description:
    "Sign in or create your Magical Hair Studio account using a fast, passwordless email OTP verification code.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-sm text-muted">
              Loading login...
            </div>
          }
        >
          <LoginClient />
        </Suspense>
      </main>
      <Footer />
      <MobileGlassDock />
      <CartDrawer />
    </div>
  );
}
