import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileGlassDock } from "@/components/MobileGlassDock";
import { ProductDetailLoader } from "@/components/ProductDetailLoader";

export const metadata: Metadata = {
  title: "Service & Product Details — Magical Hair Studio",
  description:
    "View live product and service details, add Home Service (+₹500), and book your studio time slot.",
};

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailLoader id={id} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
              <div className="h-96 rounded-[30px] bg-sand/40" />
            </div>
          }
        >
          <ProductDetailContent params={params} />
        </Suspense>
      </main>
      <Footer />
      <MobileGlassDock />
      <CartDrawer />
    </div>
  );
}
