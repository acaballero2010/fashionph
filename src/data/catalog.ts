export type CollectionSlug =
  | "All"
  | "New Arrivals"
  | "Outerwear"
  | "Essentials"
  | "Accessories";

export type SizeOption = "XS" | "S" | "M" | "L" | "XL" | "OS";

export type ProductStatus = "New" | "Limited" | "Sold Out";

export interface ProductColor {
  name: string;
  hex: string;
  image: string;
  hoverImage: string;
  gallery: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  price: number; // PHP base
  category: "Outerwear" | "Tops" | "Trousers" | "Knitwear" | "Accessories";
  collections: CollectionSlug[];
  material: string;
  composition: string;
  status?: ProductStatus;
  colors: ProductColor[];
  sizes: { size: SizeOption; inStock: boolean }[];
  description: string;
  fitNotes: string;
  modelInfo: string;
  careInstructions: string[];
  shippingInfo: string;
  completeTheLookIds: string[];
}

export interface LookbookHotspot {
  id: string;
  productId: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  label: string;
}

export interface LookbookEntry {
  id: string;
  lookNumber: string;
  title: string;
  season: string;
  caption: string;
  image: string;
  aspect: "portrait" | "wide" | "tall";
  hotspots: LookbookHotspot[];
}

export interface JournalEntry {
  id: string;
  issue: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  image: string;
  body: string[];
}

export const COLLECTION_TABS: CollectionSlug[] = [
  "All",
  "New Arrivals",
  "Outerwear",
  "Essentials",
  "Accessories",
];

export const MATERIALS = [
  "Merino Wool",
  "Organic Cotton",
  "Mulberry Silk",
  "Belgian Linen",
  "Italian Calfskin",
  "Cashmere",
] as const;

export const HERO_CAMPAIGN = {
  eyebrow: "AUTUMN / WINTER 26 — COLLECTION 04",
  title: "Still Form",
  subtitle:
    "Architectural tailoring and quiet natural fibers cut for unhurried movement. Crafted in small runs across Biella, Porto, and Kyoto.",
  image:
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2200&q=85",
  secondaryBanner:
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=2000&q=85",
};

export const PRODUCTS: Product[] = [
  {
    id: "structured-wool-overcoat",
    sku: "NR-AW26-001",
    name: "Double-Faced Wool Overcoat",
    subtitle: "Hand-finished dropped shoulder silhouette",
    price: 13800,
    category: "Outerwear",
    collections: ["New Arrivals", "Outerwear"],
    material: "Merino Wool",
    composition: "90% Extra-Fine Merino Wool, 10% Mulberry Silk",
    status: "New",
    colors: [
      {
        name: "Charcoal Ink",
        hex: "#232322",
        image:
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Oatmeal Melange",
        hex: "#C9C0B3",
        image:
          "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: false },
    ],
    description:
      "Cut from double-faced Italian merino woven in Biella, this unlined overcoat achieves sculptural structure without weight. Blind-stitched seams, horn buttons, and an elongated notched lapel create an effortless vertical line.",
    fitNotes:
      "Relaxed architectural cut designed to layer over knitwear. Take your usual size for an intentional drape, or size down for a closer shoulder.",
    modelInfo: "Model is 178 cm / 5'10\" and wears size S.",
    careInstructions: [
      "90% RWS-certified Extra-Fine Merino Wool, 10% Mulberry Silk",
      "Dry clean only with gentle hydrocarbon solvent",
      "Steam vertically on low heat; do not tumble dry",
      "Store on a wide-shouldered wooden hanger",
    ],
    shippingInfo:
      "Complimentary express courier nationwide on orders over ₱6,500. Returns and size exchanges accepted within 30 days in unworn condition with original garment bag.",
    completeTheLookIds: [
      "pleated-wide-trouser",
      "ribbed-merino-turtleneck",
      "sculpted-leather-tote",
    ],
  },
  {
    id: "draped-silk-shirt",
    sku: "NR-AW26-002",
    name: "Draped Mulberry Silk Shirt",
    subtitle: "Fluid concealed-placket tunic shirt",
    price: 6800,
    category: "Tops",
    collections: ["New Arrivals", "Essentials"],
    material: "Mulberry Silk",
    composition: "100% 22-Momme Sandwashed Mulberry Silk",
    status: "New",
    colors: [
      {
        name: "Chalk Ivory",
        hex: "#EFECE4",
        image:
          "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Obsidian",
        hex: "#181817",
        image:
          "https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: true },
    ],
    description:
      "Tailored from heavy 22-momme sandwashed mulberry silk with a matte, suede-like hand feel. Finished with French seams, mother-of-pearl cuff buttons, and a crisp concealed placket.",
    fitNotes: "Generously proportioned through the torso with elongated cuffs.",
    modelInfo: "Model is 176 cm / 5'9\" and wears size S.",
    careInstructions: [
      "100% Grade-6A Mulberry Silk (22-Momme)",
      "Hand wash cold with pH-neutral silk detergent or dry clean",
      "Line dry in shade; steam lightly on reverse",
    ],
    shippingInfo:
      "Complimentary express courier nationwide on orders over ₱6,500. Returns accepted within 30 days.",
    completeTheLookIds: [
      "pleated-wide-trouser",
      "minimalist-leather-belt",
      "structured-wool-overcoat",
    ],
  },
  {
    id: "pleated-wide-trouser",
    sku: "NR-AW26-003",
    name: "Double-Pleated Wide Trouser",
    subtitle: "High-waisted virgin wool tailoring",
    price: 5950,
    category: "Trousers",
    collections: ["Essentials", "New Arrivals"],
    material: "Merino Wool",
    composition: "100% High-Twist Virgin Merino Wool",
    colors: [
      {
        name: "Warm Slate",
        hex: "#4C4B47",
        image:
          "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Stone Sand",
        hex: "#D6CFC2",
        image:
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: true },
    ],
    description:
      "Anchored at the natural waist with twin forward pleats that release into a full, fluid leg. Woven from breathable high-twist virgin wool that resists creasing from morning to evening.",
    fitNotes: "True to waist size with a full-length 80 cm inseam.",
    modelInfo: "Model is 179 cm / 5'10.5\" and wears size M.",
    careInstructions: [
      "100% Virgin Merino Wool, Cupro half-lining",
      "Dry clean only",
      "Press along crease with damp cloth",
    ],
    shippingInfo:
      "Complimentary express courier nationwide on orders over ₱6,500. Returns accepted within 30 days.",
    completeTheLookIds: [
      "draped-silk-shirt",
      "washed-linen-blazer",
      "minimalist-leather-belt",
    ],
  },
  {
    id: "cropped-boucle-jacket",
    sku: "NR-AW26-004",
    name: "Cropped Raw-Edge Bouclé Jacket",
    subtitle: "Boxy collarless atelier jacket",
    price: 9800,
    category: "Outerwear",
    collections: ["Outerwear", "New Arrivals"],
    material: "Merino Wool",
    composition: "72% Italian Virgin Wool, 28% Organic Cotton",
    status: "Limited",
    colors: [
      {
        name: "Ecru Twill",
        hex: "#E6E1D6",
        image:
          "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Espresso",
        hex: "#3A2F2A",
        image:
          "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: false },
      { size: "XL", inStock: false },
    ],
    description:
      "Textured bouclé yarn woven on vintage looms in Prato. Cut to sit cleanly at the high hip with concealed snap closures, structured sleeves, and subtle hand-fringed trim.",
    fitNotes: "Boxy cropped silhouette. Fits true to size.",
    modelInfo: "Model is 175 cm / 5'9\" and wears size S.",
    careInstructions: [
      "72% Italian Virgin Wool, 28% Organic Cotton",
      "Specialist dry clean only",
    ],
    shippingInfo:
      "Numbered limited edition of 150 pieces. Ships in cotton archive garment cover.",
    completeTheLookIds: [
      "heavyweight-organic-tee",
      "pleated-wide-trouser",
      "sculpted-leather-tote",
    ],
  },
  {
    id: "heavyweight-organic-tee",
    sku: "NR-AW26-005",
    name: "Heavyweight Architectural Tee",
    subtitle: "310gsm combed organic cotton jersey",
    price: 2450,
    category: "Tops",
    collections: ["Essentials"],
    material: "Organic Cotton",
    composition: "100% GOTS-Certified Organic Cotton (310gsm)",
    colors: [
      {
        name: "Gallery White",
        hex: "#F6F5F0",
        image:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Carbon Black",
        hex: "#1A1A19",
        image:
          "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Mineral Grey",
        hex: "#9B9A94",
        image:
          "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: true },
    ],
    description:
      "Knitted in Porto from long-staple organic cotton at a substantial 310gsm weight so it holds its sculptural boxy form wash after wash. Detailed with a high, dense 2.5cm ribbed collar.",
    fitNotes: "Relaxed boxy fit with slightly dropped shoulder.",
    modelInfo: "Model is 182 cm / 6'0\" and wears size L.",
    careInstructions: [
      "100% GOTS-Certified Organic Cotton",
      "Machine wash cold inside-out",
      "Reshape and dry flat",
    ],
    shippingInfo: "Complimentary express courier nationwide on orders over ₱6,500.",
    completeTheLookIds: [
      "pleated-wide-trouser",
      "washed-linen-blazer",
      "minimalist-leather-belt",
    ],
  },
  {
    id: "ribbed-merino-turtleneck",
    sku: "NR-AW26-006",
    name: "Fine-Ribbed Merino Turtleneck",
    subtitle: "Second-skin Italian extrafine knit",
    price: 5400,
    category: "Knitwear",
    collections: ["New Arrivals", "Essentials"],
    material: "Merino Wool",
    composition: "100% 18-Gauge Extra-Fine Merino Wool",
    status: "New",
    colors: [
      {
        name: "Ash Taupe",
        hex: "#A69E93",
        image:
          "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Deep Ink",
        hex: "#1C1C1B",
        image:
          "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: true },
    ],
    description:
      "Fully-fashioned 18-gauge merino wool engineered for weightless warmth. Fine vertical ribbing follows the body cleanly without clinging, making it an essential base beneath tailoring.",
    fitNotes: "Close, refined fit. Size up for a looser drape.",
    modelInfo: "Model is 177 cm / 5'9.5\" and wears size S.",
    careInstructions: [
      "100% Extra-Fine Zegna Baruffa Merino Wool",
      "Hand wash cold using wool wash",
      "Dry flat away from direct heat",
    ],
    shippingInfo: "Complimentary express courier nationwide on orders over ₱6,500.",
    completeTheLookIds: [
      "structured-wool-overcoat",
      "pleated-wide-trouser",
      "cashmere-knit-scarf",
    ],
  },
  {
    id: "washed-linen-blazer",
    sku: "NR-AW26-007",
    name: "Relaxed Washed Linen Blazer",
    subtitle: "Unstructured single-breasted tailoring",
    price: 8950,
    category: "Outerwear",
    collections: ["Outerwear", "Essentials"],
    material: "Belgian Linen",
    composition: "100% Heavyweight 340gsm Belgian Linen",
    colors: [
      {
        name: "Raw Flax",
        hex: "#D5CCB9",
        image:
          "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Slate Charcoal",
        hex: "#323331",
        image:
          "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: true },
    ],
    description:
      "Enzyme-washed Belgian linen softens the sharp lines of traditional menswear tailoring. Half-lined in breathable Bemberg cupro with jetted pockets and genuine corozo nut buttons.",
    fitNotes: "Relaxed tailoring with soft natural shoulder.",
    modelInfo: "Model is 181 cm / 5'11\" and wears size M.",
    careInstructions: [
      "100% Belgian Flax Linen (340gsm)",
      "Dry clean recommended to preserve lapel roll",
      "Steam while damp",
    ],
    shippingInfo: "Complimentary express courier nationwide on orders over ₱6,500.",
    completeTheLookIds: [
      "heavyweight-organic-tee",
      "pleated-wide-trouser",
      "sculpted-leather-tote",
    ],
  },
  {
    id: "sculpted-leather-tote",
    sku: "NR-AW26-008",
    name: "Sculpted Calfskin Atelier Tote",
    subtitle: "Architectural full-grain day bag",
    price: 11500,
    category: "Accessories",
    collections: ["Accessories", "New Arrivals"],
    material: "Italian Calfskin",
    composition: "100% Vegetable-Tanned Full-Grain Italian Calfskin",
    status: "Limited",
    colors: [
      {
        name: "Noir Matte",
        hex: "#151514",
        image:
          "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Saddle Cognac",
        hex: "#7A4B2A",
        image:
          "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [{ size: "OS", inStock: true }],
    description:
      "Hand-assembled in Tuscany from vegetable-tanned calfskin that develops a rich patina over years of daily use. Fits a 16-inch laptop effortlessly with a suede-lined interior slip pocket.",
    fitNotes: "Dimensions: 39 cm (H) × 34 cm (W) × 14 cm (D). Handle drop: 26 cm.",
    modelInfo: "One size. Accommodates up to 16\" laptop.",
    careInstructions: [
      "100% Vegetable-Tanned Italian Calfskin",
      "Wipe clean with a dry soft cotton cloth",
      "Store stuffed inside the included linen dust bag",
    ],
    shippingInfo: "Ships with archival linen dust bag and leather care card.",
    completeTheLookIds: [
      "structured-wool-overcoat",
      "draped-silk-shirt",
      "cashmere-knit-scarf",
    ],
  },
  {
    id: "cashmere-knit-scarf",
    sku: "NR-AW26-009",
    name: "Brushed Cashmere Blanket Scarf",
    subtitle: "Generous 7-gauge Mongolian cashmere",
    price: 4950,
    category: "Accessories",
    collections: ["New Arrivals", "Accessories"],
    material: "Cashmere",
    composition: "100% Grade-A Inner Mongolian Cashmere",
    status: "New",
    colors: [
      {
        name: "Warm Oat",
        hex: "#DDD5C7",
        image:
          "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Graphite",
        hex: "#3E3E3C",
        image:
          "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [{ size: "OS", inStock: true }],
    description:
      "Knitted in a lofty 7-gauge rib and gently brushed for an airy, cloud-like halo. Oversized enough to double as a travel wrap.",
    fitNotes: "Dimensions: 210 cm × 52 cm.",
    modelInfo: "One size.",
    careInstructions: [
      "100% Traceable Mongolian Cashmere",
      "Hand wash cold or dry clean",
      "Comb lightly with a cashmere brush after wear",
    ],
    shippingInfo: "Complimentary express courier nationwide on orders over ₱6,500.",
    completeTheLookIds: [
      "structured-wool-overcoat",
      "ribbed-merino-turtleneck",
      "sculpted-leather-tote",
    ],
  },
  {
    id: "poplin-oversized-shirt",
    sku: "NR-AW26-010",
    name: "Crisp Poplin Architectural Shirt",
    subtitle: "High-density Japanese cotton poplin",
    price: 4450,
    category: "Tops",
    collections: ["Essentials"],
    material: "Organic Cotton",
    composition: "100% High-Density Organic Cotton Poplin",
    colors: [
      {
        name: "Optic White",
        hex: "#F8F8F6",
        image:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Ice Blue",
        hex: "#CBD6DF",
        image:
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: true },
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
      { size: "XL", inStock: true },
    ],
    description:
      "Woven in Okayama for a dry, papery crispness that catches light cleanly. Features a sculptural back box pleat, curved gusseted hem, and single-needle French seams throughout.",
    fitNotes: "Oversized cut with extended sleeves.",
    modelInfo: "Model is 178 cm / 5'10\" and wears size M.",
    careInstructions: [
      "100% Organic Japanese Cotton Poplin",
      "Machine wash cold on gentle cycle",
      "Warm iron while slightly damp",
    ],
    shippingInfo: "Complimentary express courier nationwide on orders over ₱6,500.",
    completeTheLookIds: [
      "pleated-wide-trouser",
      "cropped-boucle-jacket",
      "minimalist-leather-belt",
    ],
  },
  {
    id: "belted-gabardine-trench",
    sku: "NR-AW26-011",
    name: "Belted Cotton Gabardine Trench",
    subtitle: "Water-repellent storm-flap coat",
    price: 14900,
    category: "Outerwear",
    collections: ["Outerwear"],
    material: "Organic Cotton",
    composition: "100% Compact Water-Repellent Organic Cotton Gabardine",
    status: "Sold Out",
    colors: [
      {
        name: "Putty Khaki",
        hex: "#BDB4A2",
        image:
          "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "XS", inStock: false },
      { size: "S", inStock: false },
      { size: "M", inStock: false },
      { size: "L", inStock: false },
      { size: "XL", inStock: false },
    ],
    description:
      "Our signature full-length trench cut from densely woven Italian cotton gabardine with a PFC-free water-repellent finish. Raglan sleeves allow effortless layering over blazers.",
    fitNotes: "Generous full-length cut. Currently archived until next restock.",
    modelInfo: "Model is 180 cm / 5'11\" and wears size M.",
    careInstructions: [
      "100% Organic Cotton Gabardine",
      "Dry clean only",
    ],
    shippingInfo: "Join the waitlist via newsletter for Restock Edition 02.",
    completeTheLookIds: [
      "structured-wool-overcoat",
      "washed-linen-blazer",
      "sculpted-leather-tote",
    ],
  },
  {
    id: "minimalist-leather-belt",
    sku: "NR-AW26-012",
    name: "Bridle Leather Architectural Belt",
    subtitle: "Brushed solid-brass pin buckle",
    price: 3200,
    category: "Accessories",
    collections: ["Accessories", "Essentials"],
    material: "Italian Calfskin",
    composition: "100% Full-Grain Bridle Leather, Solid Brushed Brass",
    colors: [
      {
        name: "Black / Brass",
        hex: "#181817",
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1400&q=85",
        ],
      },
      {
        name: "Dark Chestnut",
        hex: "#4F3424",
        image:
          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=85",
        hoverImage:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1400&q=85",
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=85",
        ],
      },
    ],
    sizes: [
      { size: "S", inStock: true },
      { size: "M", inStock: true },
      { size: "L", inStock: true },
    ],
    description:
      "Cut from a single 3.2cm strap of vegetable-tanned bridle leather with hand-burnished edges and a custom geometric brushed brass buckle.",
    fitNotes: "S (75–85 cm), M (85–95 cm), L (95–105 cm).",
    modelInfo: "Width: 3.2 cm.",
    careInstructions: [
      "100% Vegetable-Tanned Bridle Leather",
      "Condition occasionally with neutral beeswax balm",
    ],
    shippingInfo: "Complimentary express courier nationwide on orders over ₱6,500.",
    completeTheLookIds: [
      "pleated-wide-trouser",
      "draped-silk-shirt",
      "poplin-oversized-shirt",
    ],
  },
];

export const LOOKBOOK_ENTRIES: LookbookEntry[] = [
  {
    id: "look-01",
    lookNumber: "LOOK 01",
    title: "Monolith in Wool",
    season: "AW26 — STILL FORM",
    caption:
      "Double-Faced Wool Overcoat layered over Fine-Ribbed Merino and Double-Pleated Wide Trousers.",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85",
    aspect: "tall",
    hotspots: [
      {
        id: "hs-1",
        productId: "structured-wool-overcoat",
        x: 48,
        y: 36,
        label: "Double-Faced Wool Overcoat",
      },
      {
        id: "hs-2",
        productId: "pleated-wide-trouser",
        x: 52,
        y: 72,
        label: "Double-Pleated Wide Trouser",
      },
    ],
  },
  {
    id: "look-02",
    lookNumber: "LOOK 02",
    title: "Quiet Silk & Slate",
    season: "AW26 — STILL FORM",
    caption:
      "Fluid 22-momme Mulberry Silk paired with architectural leather accessories.",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85",
    aspect: "portrait",
    hotspots: [
      {
        id: "hs-3",
        productId: "draped-silk-shirt",
        x: 46,
        y: 42,
        label: "Draped Mulberry Silk Shirt",
      },
      {
        id: "hs-4",
        productId: "sculpted-leather-tote",
        x: 68,
        y: 66,
        label: "Sculpted Calfskin Atelier Tote",
      },
    ],
  },
  {
    id: "look-03",
    lookNumber: "LOOK 03",
    title: "Raw Flax & Shadow",
    season: "AW26 — STILL FORM",
    caption:
      "Unstructured Belgian Linen Blazer worn over 310gsm organic cotton jersey.",
    image:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85",
    aspect: "portrait",
    hotspots: [
      {
        id: "hs-5",
        productId: "washed-linen-blazer",
        x: 50,
        y: 38,
        label: "Relaxed Washed Linen Blazer",
      },
      {
        id: "hs-6",
        productId: "heavyweight-organic-tee",
        x: 54,
        y: 55,
        label: "Heavyweight Architectural Tee",
      },
    ],
  },
  {
    id: "look-04",
    lookNumber: "LOOK 04",
    title: "Prato Bouclé Study",
    season: "AW26 — STILL FORM",
    caption:
      "Cropped Raw-Edge Bouclé Jacket paired with crisp Japanese cotton poplin.",
    image:
      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1600&q=85",
    aspect: "wide",
    hotspots: [
      {
        id: "hs-7",
        productId: "cropped-boucle-jacket",
        x: 42,
        y: 44,
        label: "Cropped Raw-Edge Bouclé Jacket",
      },
      {
        id: "hs-8",
        productId: "cashmere-knit-scarf",
        x: 60,
        y: 30,
        label: "Brushed Cashmere Blanket Scarf",
      },
    ],
  },
];

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: "architecture-of-drape",
    issue: "ISSUE 14",
    category: "MATERIAL STUDY",
    title: "The Architecture of Unlined Wool",
    excerpt:
      "Inside our partner mill in Biella, where two layers of extrafine merino are invisibly joined by hand to create structure without canvas.",
    date: "OCTOBER 2026",
    readTime: "4 MIN READ",
    image:
      "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1400&q=85",
    body: [
      "Traditional tailoring relies on horsehair canvas, shoulder pads, and synthetic interlinings to enforce a silhouette. Our double-faced wool program removes every internal barrier between wearer and cloth.",
      "Two distinct faces of 18.5-micron merino wool are woven simultaneously on Dornier looms, bound by microscopic connecting threads. At our Porto atelier, craftspeople split the seam allowance by hand and blind-stitch each edge—requiring nearly four hours of handwork per coat.",
    ],
  },
  {
    id: "kyoto-poplin-notes",
    issue: "ISSUE 13",
    category: "ATELIER NOTES",
    title: "Dry Hand, Crisp Light: Okayama Poplin",
    excerpt:
      "Why high-twist single-ply cotton woven on slow shuttle looms ages with the quiet character of archival paper.",
    date: "SEPTEMBER 2026",
    readTime: "3 MIN READ",
    image:
      "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1400&q=85",
    body: [
      "Most modern shirting is mercerized for an artificial sheen that dulls after ten washes. Our Okayama poplin takes the opposite route: unmercerized long-staple organic cotton spun with high twist and finished in soft mountain spring water.",
      "The result is a crisp, architectural surface that holds volume away from the body while softening naturally along the collar and cuffs.",
    ],
  },
  {
    id: "still-form-campaign",
    issue: "ISSUE 12",
    category: "CAMPAIGN",
    title: "Still Form: Autumn / Winter 26",
    excerpt:
      "Photographed in concrete daylight across Lisbon's modernist pavilions—a study in restraint, proportion, and tactile neutrality.",
    date: "AUGUST 2026",
    readTime: "5 MIN READ",
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85",
    body: [
      "For Collection 04, we stripped our palette back to six mineral tones: Charcoal Ink, Warm Slate, Chalk Ivory, Raw Flax, Ash Taupe, and Obsidian.",
      "When color recedes, proportion and texture take the lead—the dry grain of Belgian linen against matte mulberry silk, and the weight of 310gsm cotton under brushed Mongolian cashmere.",
    ],
  },
];

export const SIZE_CHART_CM = [
  { size: "XS", chest: "82–86", waist: "66–70", hip: "90–94", shoulder: "42" },
  { size: "S", chest: "87–91", waist: "71–75", hip: "95–99", shoulder: "44" },
  { size: "M", chest: "92–97", waist: "76–81", hip: "100–105", shoulder: "46" },
  { size: "L", chest: "98–103", waist: "82–87", hip: "106–111", shoulder: "48" },
  { size: "XL", chest: "104–110", waist: "88–94", hip: "112–118", shoulder: "50" },
];

export const SIZE_CHART_IN = [
  { size: "XS", chest: "32.3–33.9", waist: "26.0–27.6", hip: "35.4–37.0", shoulder: "16.5" },
  { size: "S", chest: "34.3–35.8", waist: "28.0–29.5", hip: "37.4–39.0", shoulder: "17.3" },
  { size: "M", chest: "36.2–38.2", waist: "29.9–31.9", hip: "39.4–41.3", shoulder: "18.1" },
  { size: "L", chest: "38.6–40.6", waist: "32.3–34.3", hip: "41.7–43.7", shoulder: "18.9" },
  { size: "XL", chest: "40.9–43.3", waist: "34.6–37.0", hip: "44.1–46.5", shoulder: "19.7" },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
