import { Header } from "@/components/Header";
import { HeroBannerCarousel } from "@/components/HeroBannerCarousel";
import { ServiceIconsSection } from "@/components/ServiceIconsSection";
import { StudioCatalogSection } from "@/components/StudioCatalogSection";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileGlassDock } from "@/components/MobileGlassDock";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <Header />
      <main className="flex-1">
        <HeroBannerCarousel />
        <ServiceIconsSection />
        <StudioCatalogSection />
      </main>
      <Footer />
      <MobileGlassDock />
      <CartDrawer />
    </div>
  );
}
