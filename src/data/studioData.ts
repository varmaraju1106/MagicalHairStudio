export type StudioCategory = "all" | "cutting" | "solutions" | "wigs";

export const HOME_SERVICE_FEE = 500;

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export interface BannerSlide {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  ctaLabel: string;
  ctaCategory: StudioCategory;
  secondaryLabel: string;
  image: string;
  imageAlt: string;
  badge: string;
}

export interface AnimatedService {
  id: Exclude<StudioCategory, "all">;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  startingPrice: number;
  duration: string;
  accentLabel: string;
}

export interface ExtraSpecialty {
  id: "color" | "styling" | "spa";
  title: string;
  caption: string;
  duration: string;
  price: number;
}

export interface ProductFAQ {
  q: string;
  a: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: Exclude<StudioCategory, "all">;
  categoryLabel: string;
  description: string;
  longDescription: string;
  price: number;
  originalPrice?: number;
  badge?: string;
  durationOrSize: string;
  image: string;
  gallery: string[];
  rating: number;
  reviewsCount: number;
  highlights: string[];
  included: string[];
  careNote: string;
  stylists: string[];
  faqs: ProductFAQ[];
}

export interface StudioNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  tag: "Offer" | "Studio" | "Order" | "Wigs";
}

export interface SubCategoryLink {
  label: string;
  description: string;
  href: string;
  category: StudioCategory;
  badge?: "New" | "Popular" | "Pro";
  image: string;
  price: string;
  featuredItemId: string;
}

export interface SubCategoryGroup {
  heading: string;
  items: SubCategoryLink[];
}

export interface MegaCategory {
  id: string;
  label: string;
  tagline: string;
  countLabel: string;
  filterCategory: StudioCategory;
  image: string;
  featuredTitle: string;
  featuredSubtitle: string;
  featuredPrice: string;
  featuredItemId: string;
  groups: SubCategoryGroup[];
}

export const STORE_TIME_SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
  "5:30 PM",
  "7:00 PM",
];

export const MEGA_CATEGORIES: MegaCategory[] = [
  {
    id: "cutting",
    label: "Hair Cutting",
    tagline: "Precision cuts, layers & blowouts",
    countLabel: "8 services",
    filterCategory: "cutting",
    image: "/images/banner-cutting.jpg",
    featuredTitle: "Signature Precision Cut",
    featuredSubtitle: "Cleanse, custom cut & silk blowout",
    featuredPrice: "₹1,499",
    featuredItemId: "cut-signature",
    groups: [
      {
        heading: "Signature Haircuts",
        items: [
          {
            label: "Precision Bob & Lob",
            description: "Crisp architectural ends & shape",
            href: "/products/cut-signature",
            category: "cutting",
            badge: "Popular",
            image: "/images/banner-cutting.jpg",
            price: "₹1,499",
            featuredItemId: "cut-signature",
          },
          {
            label: "Butterfly Layers",
            description: "Voluminous face-framing cascade",
            href: "/products/cut-layers",
            category: "cutting",
            badge: "New",
            image: "/images/sub-layers.jpg",
            price: "₹1,899",
            featuredItemId: "cut-layers",
          },
          {
            label: "Long Seamless Layers",
            description: "Weightless movement & polish",
            href: "/products/cut-layers",
            category: "cutting",
            image: "/images/sub-layers.jpg",
            price: "₹1,899",
            featuredItemId: "cut-layers",
          },
          {
            label: "Curtain Bangs Trim",
            description: "Soft cheekbone contour fringe",
            href: "/products/cut-signature",
            category: "cutting",
            image: "/images/banner-cutting.jpg",
            price: "₹1,499",
            featuredItemId: "cut-signature",
          },
        ],
      },
      {
        heading: "Styling & Finish",
        items: [
          {
            label: "Silk Press Blowout",
            description: "Sleek humidity-shield finish",
            href: "/products/sol-keratin",
            category: "cutting",
            image: "/images/sub-keratin.jpg",
            price: "₹3,499",
            featuredItemId: "sol-keratin",
          },
          {
            label: "Bridal & Event Waves",
            description: "Sculpted soft-glam ripples",
            href: "/products/cut-bridal",
            category: "cutting",
            badge: "Pro",
            image: "/images/sub-bridal-waves.jpg",
            price: "₹2,999",
            featuredItemId: "cut-bridal",
          },
          {
            label: "Textured Shag Cut",
            description: "Editorial feathered texture",
            href: "/products/cut-layers",
            category: "cutting",
            image: "/images/sub-layers.jpg",
            price: "₹1,899",
            featuredItemId: "cut-layers",
          },
        ],
      },
    ],
  },
  {
    id: "solutions",
    label: "Hair Solutions",
    tagline: "Scalp therapy, elixirs & bond care",
    countLabel: "8 rituals",
    filterCategory: "solutions",
    image: "/images/banner-solutions.jpg",
    featuredTitle: "Golden Growth Serum",
    featuredSubtitle: "Peptide + rosemary dropper elixir",
    featuredPrice: "₹1,299",
    featuredItemId: "sol-elixir",
    groups: [
      {
        heading: "Scalp & Root Elixirs",
        items: [
          {
            label: "Golden Growth Serum",
            description: "Cold-pressed root density drops",
            href: "/products/sol-elixir",
            category: "solutions",
            badge: "Popular",
            image: "/images/banner-solutions.jpg",
            price: "₹1,299",
            featuredItemId: "sol-elixir",
          },
          {
            label: "Peptide Follicle Tonic",
            description: "Strengthens fragile hairlines",
            href: "/products/sol-elixir",
            category: "solutions",
            image: "/images/banner-solutions.jpg",
            price: "₹1,299",
            featuredItemId: "sol-elixir",
          },
          {
            label: "Cooling Scalp Mist",
            description: "Instant balance & hydration",
            href: "/products/sol-elixir",
            category: "solutions",
            badge: "New",
            image: "/images/banner-solutions.jpg",
            price: "₹1,299",
            featuredItemId: "sol-elixir",
          },
        ],
      },
      {
        heading: "Repair Treatments",
        items: [
          {
            label: "Velvet Keratin Bond",
            description: "90-min mirror-smooth infusion",
            href: "/products/sol-keratin",
            category: "solutions",
            badge: "Pro",
            image: "/images/sub-keratin.jpg",
            price: "₹3,499",
            featuredItemId: "sol-keratin",
          },
          {
            label: "Split-End Seal Mask",
            description: "Locks cuticle moisture in",
            href: "/products/sol-keratin",
            category: "solutions",
            image: "/images/sub-keratin.jpg",
            price: "₹3,499",
            featuredItemId: "sol-keratin",
          },
          {
            label: "Anti-Frizz Gloss Veil",
            description: "Sleek humidity protection",
            href: "/products/color-balayage",
            category: "solutions",
            image: "/images/sub-balayage.jpg",
            price: "₹4,299",
            featuredItemId: "color-balayage",
          },
        ],
      },
    ],
  },
  {
    id: "wigs",
    label: "Custom Wigs",
    tagline: "Hand-tied HD lace & crown toppers",
    countLabel: "6 units",
    filterCategory: "wigs",
    image: "/images/banner-wigs.jpg",
    featuredTitle: "Aurelia Honey Wave",
    featuredSubtitle: "HD Swiss lace · 180% Remy hair",
    featuredPrice: "₹14,999",
    featuredItemId: "wig-honey",
    groups: [
      {
        heading: "Lace Front Units",
        items: [
          {
            label: "Honey Wave HD Lace",
            description: "Pre-plucked 20 in Remy waves",
            href: "/products/wig-honey",
            category: "wigs",
            badge: "New",
            image: "/images/banner-wigs.jpg",
            price: "₹14,999",
            featuredItemId: "wig-honey",
          },
          {
            label: "Espresso Silk Straight",
            description: "Glass-hair sleek finish",
            href: "/products/wig-espresso",
            category: "wigs",
            badge: "Popular",
            image: "/images/sub-straight-wig.jpg",
            price: "₹12,499",
            featuredItemId: "wig-espresso",
          },
          {
            label: "Custom Glueless Fit",
            description: "Tailored cap & hairline melt",
            href: "/products/wig-honey",
            category: "wigs",
            badge: "Pro",
            image: "/images/banner-wigs.jpg",
            price: "₹14,999",
            featuredItemId: "wig-honey",
          },
        ],
      },
      {
        heading: "Toppers & Care",
        items: [
          {
            label: "Crown Volume Topper",
            description: "Featherlight clip-in fullness",
            href: "/products/wig-espresso",
            category: "wigs",
            image: "/images/sub-straight-wig.jpg",
            price: "₹12,499",
            featuredItemId: "wig-espresso",
          },
          {
            label: "Sculpted Wig Stand",
            description: "Travertine & gold display",
            href: "/products/wig-honey",
            category: "wigs",
            image: "/images/banner-wigs.jpg",
            price: "₹14,999",
            featuredItemId: "wig-honey",
          },
          {
            label: "Wig Revive Care Kit",
            description: "Sulfate-free wash & silk brush",
            href: "/products/sol-elixir",
            category: "wigs",
            image: "/images/banner-solutions.jpg",
            price: "₹1,299",
            featuredItemId: "sol-elixir",
          },
        ],
      },
    ],
  },
  {
    id: "color",
    label: "Color & Gloss",
    tagline: "Balayage, toning & mirror glaze",
    countLabel: "6 finishes",
    filterCategory: "cutting",
    image: "/images/sub-balayage.jpg",
    featuredTitle: "Soft Balayage Melt",
    featuredSubtitle: "Sun-kissed hand-painted gloss",
    featuredPrice: "₹4,299",
    featuredItemId: "color-balayage",
    groups: [
      {
        heading: "Dimensional Color",
        items: [
          {
            label: "Soft Balayage Melt",
            description: "Sun-kissed hand-painted blend",
            href: "/products/color-balayage",
            category: "cutting",
            badge: "Popular",
            image: "/images/sub-balayage.jpg",
            price: "₹4,299",
            featuredItemId: "color-balayage",
          },
          {
            label: "Honey Ribbon Highlights",
            description: "Warm golden face brightness",
            href: "/products/color-balayage",
            category: "cutting",
            image: "/images/sub-balayage.jpg",
            price: "₹4,299",
            featuredItemId: "color-balayage",
          },
          {
            label: "Espresso Rich Gloss",
            description: "Deep velvet brunette tone",
            href: "/products/sol-keratin",
            category: "cutting",
            image: "/images/sub-keratin.jpg",
            price: "₹3,499",
            featuredItemId: "sol-keratin",
          },
        ],
      },
      {
        heading: "Toning & Protection",
        items: [
          {
            label: "Brass-Free Toner",
            description: "Balances warmth cleanly",
            href: "/products/cut-bridal",
            category: "solutions",
            image: "/images/sub-bridal-waves.jpg",
            price: "₹2,999",
            featuredItemId: "cut-bridal",
          },
          {
            label: "Bond-Shield Color Add",
            description: "Protects curl & cuticle",
            href: "/products/sol-elixir",
            category: "solutions",
            badge: "Pro",
            image: "/images/banner-solutions.jpg",
            price: "₹1,299",
            featuredItemId: "sol-elixir",
          },
        ],
      },
    ],
  },
];

export const NAV_ITEMS: { label: string; href: string; category?: StudioCategory }[] = [
  { label: "Home", href: "/#home" },
  { label: "Services", href: "/#services" },
  { label: "Collection", href: "/#collection" },
];

export const BANNER_SLIDES: BannerSlide[] = [
  {
    id: "banner-cutting",
    eyebrow: "Magical Hair Studio",
    title: "Sculpted Precision",
    highlight: "Hair Cutting",
    description:
      "Architectural cuts, effortless layers, and signature silk blowouts tailored to frame your features and move naturally every day.",
    ctaLabel: "Explore Cutting",
    ctaCategory: "cutting",
    secondaryLabel: "View Services",
    image: "/images/banner-cutting.jpg",
    imageAlt: "Stylist using brushed champagne gold scissors to precisely cut glossy espresso hair",
    badge: "Signature Craft",
  },
  {
    id: "banner-solutions",
    eyebrow: "Clinical Botanical Care",
    title: "Restorative Scalp &",
    highlight: "Hair Solutions",
    description:
      "Peptide-rich elixirs, keratin smoothing rituals, and targeted hair density treatments designed to awaken shine from root to tip.",
    ctaLabel: "Explore Solutions",
    ctaCategory: "solutions",
    secondaryLabel: "Shop Elixirs",
    image: "/images/banner-solutions.jpg",
    imageAlt: "Amber glass serum dropper bottles with a glistening golden hair solution droplet",
    badge: "Pure Elixir",
  },
  {
    id: "banner-wigs",
    eyebrow: "Bespoke Couture Units",
    title: "Seamless Custom",
    highlight: "Luxury Wigs",
    description:
      "Hand-tied Swiss lace fronts and 100% Remy human hair pieces custom-colored, cut, and fitted for undetectable everyday confidence.",
    ctaLabel: "Explore Wigs",
    ctaCategory: "wigs",
    secondaryLabel: "Browse Units",
    image: "/images/banner-wigs.jpg",
    imageAlt: "Voluminous honey-brunette wavy luxury human hair wig on a sculpted stone and gold stand",
    badge: "100% Remy Hair",
  },
];

export const ANIMATED_SERVICES: AnimatedService[] = [
  {
    id: "cutting",
    title: "Hair Cutting",
    subtitle: "Precision Scissors & Styling",
    description:
      "Bespoke dry & wet cutting, face-framing layers, texture sculpting, and salon blowouts engineered for effortless grow-out.",
    highlights: ["Consultation included", "Silk wash & finish", "Home service +₹500"],
    startingPrice: 1499,
    duration: "60 min",
    accentLabel: "Live Snip Animation",
  },
  {
    id: "solutions",
    title: "Hair Solutions",
    subtitle: "Scalp & Follicle Therapy",
    description:
      "Targeted serum infusions, bond repair rituals, anti-hairfall formulas, and deep hydration masks formulated for lasting vitality.",
    highlights: ["Botanical peptides", "Zero harsh sulfates", "Home service +₹500"],
    startingPrice: 1299,
    duration: "45 min",
    accentLabel: "Live Serum Animation",
  },
  {
    id: "wigs",
    title: "Custom Wigs",
    subtitle: "Hand-Tied Lace & Fit",
    description:
      "Natural-parting lace front wigs, crown toppers, and bespoke color-matched units crafted from soft, breathable virgin hair.",
    highlights: ["Invisible hairline", "Custom fitting", "Home fitting +₹500"],
    startingPrice: 12499,
    duration: "Custom Fit",
    accentLabel: "Live Flow Animation",
  },
];

export const EXTRA_SPECIALTIES: ExtraSpecialty[] = [
  {
    id: "color",
    title: "Color & Gloss",
    caption: "Luminous balayage, tone refresh & mirror glaze",
    duration: "90 min",
    price: 4299,
  },
  {
    id: "styling",
    title: "Heat Styling",
    caption: "Silk press, bridal waves & volume blowout",
    duration: "45 min",
    price: 2999,
  },
  {
    id: "spa",
    title: "Scalp Spa",
    caption: "Warm botanical steam & tension-relief ritual",
    duration: "50 min",
    price: 1999,
  },
];

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "cut-signature",
    name: "Signature Precision Cut",
    category: "cutting",
    categoryLabel: "Hair Cutting",
    description:
      "Tailored haircut with luxury scalp cleanse, conditioning veil, and silky round-brush blowout.",
    longDescription:
      "Our flagship precision haircut begins with a one-on-one face-shape and texture analysis, followed by an aromatic scalp cleanse, deep botanical conditioning veil, and architectural wet-and-dry scissor sculpting designed to fall effortlessly even weeks after your visit.",
    price: 1499,
    originalPrice: 1899,
    badge: "Most Booked",
    durationOrSize: "60 min session",
    image: "/images/banner-cutting.jpg",
    gallery: [
      "/images/banner-cutting.jpg",
      "/images/sub-layers.jpg",
      "/images/sub-keratin.jpg",
    ],
    rating: 4.9,
    reviewsCount: 284,
    highlights: ["1:1 Face-shape mapping", "Botanical wash & steam", "Blowout & shine mist"],
    included: [
      "Personal consultation with senior stylist",
      "Clarifying & hydrating scalp massage wash",
      "Wet & dry precision scissor tailoring",
      "Round-brush silky blowout & split-end glaze",
      "Complimentary 10-day fringe touch-up",
    ],
    careNote:
      "Available both inside our studio and at your home with our mobile stylist kit (+₹500 Home Service).",
    stylists: ["Ananya Rao", "Meera Nair", "Rohan Verma"],
    faqs: [
      {
        q: "What is included when I add Home Service (+₹500)?",
        a: "Our senior stylist travels to your doorstep with sanitized salon shears, capes, botanical care serums, and professional heat tools.",
      },
      {
        q: "Can I reschedule my booked store time slot?",
        a: "Yes — you can reschedule free of charge up to 4 hours before your appointment time.",
      },
    ],
  },
  {
    id: "cut-layers",
    name: "Butterfly Layers & Face Frame",
    category: "cutting",
    categoryLabel: "Hair Cutting",
    description:
      "Soft cascading movement that adds lift, volume, and effortless styling around the cheekbones.",
    longDescription:
      "Inspired by luminous editorial silhouettes, our Butterfly Layers service blends weightless shorter crown framing with long flowing lengths so your hair retains fullness while gaining airy bounce and effortless movement.",
    price: 1899,
    originalPrice: 2299,
    badge: "Trending",
    durationOrSize: "75 min session",
    image: "/images/sub-layers.jpg",
    gallery: [
      "/images/sub-layers.jpg",
      "/images/banner-cutting.jpg",
      "/images/sub-bridal-waves.jpg",
    ],
    rating: 4.9,
    reviewsCount: 196,
    highlights: ["Feathered crown lift", "Cheekbone framing", "Frizz-shield finish"],
    included: [
      "Hair density & fall-pattern assessment",
      "Multi-tier butterfly feather layering",
      "Curtain bang or face-frame contouring",
      "Volumizing blowout with cool-shot lock",
    ],
    careNote:
      "Works beautifully on straight, wavy, and softly textured medium-to-long hair.",
    stylists: ["Ananya Rao", "Priya Menon", "Rohan Verma"],
    faqs: [
      {
        q: "Will Butterfly Layers remove a lot of length?",
        a: "No! The layering preserves your overall length while adding light, bouncy movement around the face and mid-lengths.",
      },
      {
        q: "How long does the blowout finish last?",
        a: "With our humidity-shield serum finish, bouncy volume typically holds for 3–4 days.",
      },
    ],
  },
  {
    id: "cut-bridal",
    name: "Bridal & Event Hollywood Waves",
    category: "cutting",
    categoryLabel: "Hair Cutting",
    description:
      "Lustrous sculpted S-waves with mirror-glass shine, invisible pinning, and all-night hold.",
    longDescription:
      "Crafted for weddings, receptions, and editorial occasions, this signature styling session delivers smooth, uniform vintage waves that catch studio lighting from every angle without stiffness or crunch.",
    price: 2999,
    originalPrice: 3600,
    badge: "Pro Styling",
    durationOrSize: "90 min session",
    image: "/images/sub-bridal-waves.jpg",
    gallery: [
      "/images/sub-bridal-waves.jpg",
      "/images/sub-balayage.jpg",
      "/images/sub-layers.jpg",
    ],
    rating: 5.0,
    reviewsCount: 142,
    highlights: ["12-hour flexible hold", "Pearl accessory prep", "Humidity defense"],
    included: [
      "Thermal-shield gloss prep mist",
      "Precision pin-set sculpted wave work",
      "Custom veil or pearl hairpin placement",
      "Touch-up travel comb & mini shine spray",
    ],
    careNote:
      "Highly recommended with our Home Service (+₹500) so we can style you comfortably right at your venue.",
    stylists: ["Meera Nair", "Priya Menon"],
    faqs: [
      {
        q: "Should I wash my hair the same day?",
        a: "Clean, fully dry hair washed the night before holds sculpted Hollywood waves best.",
      },
    ],
  },
  {
    id: "sol-elixir",
    name: "Golden Growth Scalp Serum",
    category: "solutions",
    categoryLabel: "Solutions",
    description:
      "Concentrated rosemary, biotin, and peptide dropper elixir that nourishes roots and reduces shedding.",
    longDescription:
      "Cold-pressed rosemary leaf, Redensyl peptide complex, and golden argan micro-lipids absorb weightlessly into the scalp to energize follicles, soothe dryness, and promote thicker, glossier-looking growth over 8 weeks.",
    price: 1299,
    originalPrice: 1599,
    badge: "Bestseller",
    durationOrSize: "50 ml dropper",
    image: "/images/banner-solutions.jpg",
    gallery: [
      "/images/banner-solutions.jpg",
      "/images/sub-keratin.jpg",
      "/images/sub-balayage.jpg",
    ],
    rating: 4.8,
    reviewsCount: 412,
    highlights: ["Rosemary + Peptides", "Zero sulfates / parabens", "Dermatologist tested"],
    included: [
      "50 ml UV-protected amber glass dropper",
      "Complimentary scalp density guide card",
      "Optional in-studio or home scalp infusion session",
      "Usage reminder via Magical Studio alerts",
    ],
    careNote:
      "Apply 1 full dropper to dry or damp scalp 3–4 nights a week. No sticky residue.",
    stylists: ["Dr. Kavya Iyer", "Meera Nair"],
    faqs: [
      {
        q: "Is it safe for color-treated hair?",
        a: "Yes — it is 100% sulfate-free, silicone-free, and safe for colored and keratin-treated hair.",
      },
      {
        q: "Why is there a Home Service option on a serum?",
        a: "Choose Home Service (+₹500) to have a scalp specialist deliver the bottle and perform a relaxing 20-minute ultrasonic root infusion massage at home.",
      },
    ],
  },
  {
    id: "sol-keratin",
    name: "Velvet Keratin Bond Ritual",
    category: "solutions",
    categoryLabel: "Solutions",
    description:
      "Deep restorative in-studio infusion that smooths frizz, seals split ends, and delivers mirror shine.",
    longDescription:
      "Our formaldehyde-free botanical keratin bond infusion rebuilds fragile hair shafts from within, leaving coarse, dry, or humid-prone hair impossibly sleek, soft, and radiant for up to 14 weeks.",
    price: 3499,
    originalPrice: 4499,
    badge: "Signature Spa",
    durationOrSize: "90 min treatment",
    image: "/images/sub-keratin.jpg",
    gallery: [
      "/images/sub-keratin.jpg",
      "/images/banner-solutions.jpg",
      "/images/sub-layers.jpg",
    ],
    rating: 4.9,
    reviewsCount: 238,
    highlights: ["Formaldehyde-free", "Lasts 12–14 weeks", "Mirror glass shine"],
    included: [
      "Porosity diagnostic & purifying pre-wash",
      "Botanical amino-keratin bond mask",
      "Micro-mist thermal cuticle seal",
      "Post-care sulfate-free rinse sample",
    ],
    careNote:
      "Avoid tying hair tightly for 24 hours after the ritual to preserve peak mirror alignment.",
    stylists: ["Dr. Kavya Iyer", "Ananya Rao"],
    faqs: [
      {
        q: "Does keratin flatten natural volume completely?",
        a: "Our velvet formula removes frizz and restores glass shine while keeping natural soft bounce — never stiff or overly flat.",
      },
    ],
  },
  {
    id: "color-balayage",
    name: "Soft Balayage & Honey Gloss",
    category: "cutting",
    categoryLabel: "Color & Gloss",
    description:
      "Sun-kissed hand-painted caramel & champagne ribbons finished with a velvet mirror glaze.",
    longDescription:
      "Hand-painted seamlessly from mid-lengths to ends with bond-building protection throughout, Soft Balayage & Honey Gloss creates effortless lived-in brightness with zero harsh root lines as your hair grows.",
    price: 4299,
    originalPrice: 5200,
    badge: "Editorial Pick",
    durationOrSize: "120 min session",
    image: "/images/sub-balayage.jpg",
    gallery: [
      "/images/sub-balayage.jpg",
      "/images/sub-bridal-waves.jpg",
      "/images/sub-layers.jpg",
    ],
    rating: 4.9,
    reviewsCount: 168,
    highlights: ["Hand-painted ribbons", "Bond-shield protected", "Low-maintenance grow-out"],
    included: [
      "Custom warm/cool undertone color match",
      "Hand-painted balayage lightening",
      "Bond-repair shield infusion",
      "Champagne honey gloss toner & blowout",
    ],
    careNote:
      "Pair with our Golden Growth Scalp Serum to keep highlights luminous and silky between gloss visits.",
    stylists: ["Ananya Rao", "Rohan Verma"],
    faqs: [
      {
        q: "How often will I need touch-ups?",
        a: "Because balayage is blended organically off the root, most clients refresh the gloss every 3–4 months.",
      },
    ],
  },
  {
    id: "wig-honey",
    name: "Aurelia Honey Wave Lace Wig",
    category: "wigs",
    categoryLabel: "Custom Wigs",
    description:
      "HD Swiss lace front with pre-plucked hairline and silky 180% density Remy human hair waves.",
    longDescription:
      "Crafted from 100% ethically sourced single-donor Remy human hair, the Aurelia Honey Wave features an ultra-thin HD Swiss lace front that melts imperceptibly into every skin tone, breathable silk cap lining, and soft heat-safe waves ready to wear straight out of the box.",
    price: 14999,
    originalPrice: 17999,
    badge: "Limited Drop",
    durationOrSize: "20 in · Medium Cap",
    image: "/images/banner-wigs.jpg",
    gallery: [
      "/images/banner-wigs.jpg",
      "/images/sub-straight-wig.jpg",
      "/images/sub-balayage.jpg",
    ],
    rating: 5.0,
    reviewsCount: 94,
    highlights: ["100% Remy Human Hair", "HD Swiss invisible lace", "Heat-safe up to 210°C"],
    included: [
      "Aurelia 20 in Honey Wave HD Lace Unit",
      "Custom lace cut & hairline fitting session",
      "Adjustable elastic glueless comfort band",
      "Satin storage pouch & care booklet",
    ],
    careNote:
      "Add Home Service (+₹500) for private at-home custom fitting, lace tinting, and baby-hair styling.",
    stylists: ["Priya Menon", "Meera Nair"],
    faqs: [
      {
        q: "Can I curl, straighten, or dye this wig?",
        a: "Yes — because it is 100% virgin Remy human hair, it can be heat styled and professionally toned just like natural hair.",
      },
      {
        q: "Is glue required to wear it?",
        a: "No! The pre-fitted elastic band and interior velvet grip let you wear it completely glueless in seconds.",
      },
    ],
  },
  {
    id: "wig-espresso",
    name: "Espresso Silk Straight Lace Wig",
    category: "wigs",
    categoryLabel: "Custom Wigs",
    description:
      "Featherlight glueless HD lace straight unit delivering glass-hair sleekness and instant fullness.",
    longDescription:
      "Our sleekest couture unit drapes like mirror-polished silk with rich dimensional espresso undertones, undetectable Swiss parting, and airy micro-vented cap construction built for all-day breathable comfort.",
    price: 12499,
    originalPrice: 14999,
    badge: "New Arrival",
    durationOrSize: "18 in · Hand-tied",
    image: "/images/sub-straight-wig.jpg",
    gallery: [
      "/images/sub-straight-wig.jpg",
      "/images/banner-wigs.jpg",
      "/images/sub-keratin.jpg",
    ],
    rating: 4.9,
    reviewsCount: 77,
    highlights: ["Mirror-straight texture", "Breathable hand-tied cap", "Glueless comfort fit"],
    included: [
      "Espresso Silk Straight 18 in HD Lace Unit",
      "In-studio or home fitting consultation",
      "Protective silk travel wrap",
      "1 complimentary wash & press refresh voucher",
    ],
    careNote:
      "Brush gently from ends upward using a wide-tooth loop brush to keep the silky drape flawless.",
    stylists: ["Priya Menon", "Ananya Rao"],
    faqs: [
      {
        q: "Does the cap fit smaller or larger head sizes?",
        a: "Yes — adjustable micro-straps inside fit 21.5–23.5 inches securely with zero slipping.",
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: StudioNotification[] = [
  {
    id: "n-1",
    title: "20% Off First Precision Cut",
    message: "Book any hair cutting session this week and enjoy a complimentary botanical shine gloss.",
    time: "2m ago",
    unread: true,
    tag: "Offer",
  },
  {
    id: "n-2",
    title: "Home Service Available (₹500)",
    message: "Open any service or product card to add doorstep stylist service and pick your time slot.",
    time: "25m ago",
    unread: true,
    tag: "Studio",
  },
  {
    id: "n-3",
    title: "New Honey Wave Wig Drop",
    message: "The Aurelia HD lace front collection is now available for custom cap fitting.",
    time: "1h ago",
    unread: false,
    tag: "Wigs",
  },
];
