import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileGlassDock } from "@/components/MobileGlassDock";
import { ProfileClient } from "@/components/ProfileClient";

export const metadata: Metadata = {
  title: "My Profile & Shipping Address — Magical Hair Studio",
  description:
    "Manage your Magical Hair Studio personal details, shipping addresses with GPS map geolocation, and appointment bookings.",
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <Header />
      <main className="flex-1">
        <ProfileClient />
      </main>
      <Footer />
      <MobileGlassDock />
      <CartDrawer />
    </div>
  );
}
