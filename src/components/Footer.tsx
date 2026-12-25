import { NAV_ITEMS } from "@/data/studioData";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#17120F] text-[#FAF8F5] border-t border-gold/25 pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          <div>
            <BrandLogo tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#FAF8F5]/70">
              Precision hair cutting, botanical scalp & hair solutions, home service care, and custom hand-tied luxury wigs crafted for effortless beauty.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C994] mb-4">
              Explore
            </p>
            <ul className="space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm text-[#FAF8F5]/75 hover:text-[#E6C994] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C994] mb-4">
              Studio Hours
            </p>
            <ul className="space-y-2 text-sm text-[#FAF8F5]/75">
              <li>Tue – Fri: 10:00 AM – 8:00 PM</li>
              <li>Saturday: 9:00 AM – 7:00 PM</li>
              <li>Sunday: 11:00 AM – 5:00 PM</li>
              <li className="text-[#E6C994]/90 pt-1">hello@magicalhairstudio.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#FAF8F5]/50">
          <p>© 2026 Magical Hair Studio. All rights reserved.</p>
          <p>Precision Cuts · Hair Solutions · Luxury Wigs</p>
        </div>
      </div>
    </footer>
  );
}
