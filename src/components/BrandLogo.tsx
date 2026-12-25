import Link from "next/link";

interface BrandLogoProps {
  tone?: "dark" | "light";
  compact?: boolean;
  onDarkBanner?: boolean;
}

export function BrandLogo({ tone = "dark", compact = false, onDarkBanner = false }: BrandLogoProps) {
  const isLight = tone === "light" || onDarkBanner;

  return (
    <Link
      href="/#home"
      className="inline-flex shrink-0 items-center gap-2 sm:gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm whitespace-nowrap"
      aria-label="Magical Hair Studio Home"
    >
      {/* Minimal emblem: sculpted scissors + flowing hair strand inside an arch */}
      <span
        className={`relative flex h-8.5 w-8.5 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-hover:scale-105 ${
          isLight
            ? "border-[#E6C994]/60 bg-white/10 text-[#F0D7A2]"
            : "border-gold/50 bg-cream text-espresso"
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          {/* Flowing strand arc */}
          <path
            d="M11 29C14 21 20 15 29 11"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Stylized M / scissor blades */}
          <path
            d="M14 27L24 12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M26 27L16 12"
            stroke="#C59B5F"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Pivot sparkle */}
          <circle cx="20" cy="19.5" r="1.5" fill="#C59B5F" />
          {/* Finger rings */}
          <circle
            cx="13"
            cy="28"
            r="2.6"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle
            cx="27"
            cy="28"
            r="2.6"
            stroke="#C59B5F"
            strokeWidth="1.4"
          />
          {/* Top star glint */}
          <path
            d="M20 6L20.7 8L22.7 8.7L20.7 9.4L20 11.4L19.3 9.4L17.3 8.7L19.3 8Z"
            fill="#C59B5F"
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[18px] sm:text-[20px] font-semibold tracking-[0.03em] transition-colors ${
            isLight ? "text-[#FAF8F5]" : "text-espresso"
          }`}
          style={
            !isLight
              ? { color: "var(--nav-text-color, var(--espresso))" }
              : tone === "light"
              ? undefined
              : { color: "var(--nav-text-color, #FAF8F5)" }
          }
        >
          Magical
        </span>
        {!compact && (
          <span
            className={`text-[7.5px] sm:text-[8.5px] font-medium uppercase tracking-[0.22em] mt-0.5 transition-colors ${
              isLight ? "text-[#E6C994]/88" : "text-muted"
            }`}
            style={
              !isLight
                ? { color: "var(--nav-text-color, var(--muted))", opacity: 0.78 }
                : tone === "light"
                ? undefined
                : { color: "var(--nav-text-color, #E6C994)", opacity: 0.88 }
            }
          >
            Hair Studio
          </span>
        )}
      </span>
    </Link>
  );
}
