import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileGlassDock } from "@/components/MobileGlassDock";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — Magical Hair Studio",
  description:
    "Review your cart, toggle Home Service (+₹500), apply promo codes, and confirm your Magical Hair Studio reservation.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <Header />
      <main className="flex-1">
        <CheckoutClient />
      </main>
      <Footer />
      <MobileGlassDock />
      <CartDrawer />
    </div>
  );
}
