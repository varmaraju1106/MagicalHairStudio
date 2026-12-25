import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StudioProvider } from "@/context/StudioContext";
import { LiquidGlassFilters } from "@/components/LiquidGlassFilters";
import { GlobalCursorLight } from "@/components/GlobalCursorLight";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Magical Hair Studio — Precision Cuts, Hair Solutions & Luxury Wigs",
  description:
    "Modern hair studio featuring bespoke precision hair cutting, botanical scalp & hair restoration solutions, home services, store slot booking, and custom hand-tied luxury wigs.",
};

const themeInitScript = `
  try {
    const t = localStorage.getItem('mhs-theme');
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.dataset.theme = 'dark';
    }
  } catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-ivory text-espresso flex flex-col transition-colors duration-500">
        <LiquidGlassFilters />
        <GlobalCursorLight />
        <StudioProvider>{children}</StudioProvider>
      </body>
    </html>
  );
}
