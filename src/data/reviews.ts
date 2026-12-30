import { SizeOption } from "@/data/catalog";

export type FitVerdict = "small" | "true" | "large";

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number; // 1-5
  fit: FitVerdict;
  sizePurchased: SizeOption;
  heightCm?: number;
  verified: boolean;
  date: string;
  title: string;
  body: string;
}

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    productId: "structured-wool-overcoat",
    author: "Isabel R.",
    location: "Makati City",
    rating: 5,
    fit: "true",
    sizePurchased: "S",
    heightCm: 168,
    verified: true,
    date: "October 2026",
    title: "Sculptural drape without heavy bulk",
    body: "Wore this on an autumn trip to Tokyo and over knitwear in Tagaytay. The double-faced merino feels remarkably light yet holds a sharp lapel line all day.",
  },
  {
    id: "rev-2",
    productId: "structured-wool-overcoat",
    author: "Miguel T.",
    location: "BGC, Taguig",
    rating: 5,
    fit: "large",
    sizePurchased: "M",
    heightCm: 178,
    verified: true,
    date: "October 2026",
    title: "Generous shoulder — ideal for layering",
    body: "If you prefer a closer tailored fit, consider sizing down. I kept my usual M so I can comfortably layer a merino knit underneath.",
  },
  {
    id: "rev-3",
    productId: "draped-silk-shirt",
    author: "Camille S.",
    location: "Alabang",
    rating: 5,
    fit: "true",
    sizePurchased: "S",
    heightCm: 164,
    verified: true,
    date: "October 2026",
    title: "Matte sandwashed finish is effortless",
    body: "Breathable even in Manila humidity and transitions cleanly from office meetings to dinner. French seams inside are immaculate.",
  },
  {
    id: "rev-4",
    productId: "pleated-wide-trouser",
    author: "Rafael D.",
    location: "Cebu City",
    rating: 5,
    fit: "true",
    sizePurchased: "M",
    heightCm: 176,
    verified: true,
    date: "September 2026",
    title: "Zero creasing after a full workday",
    body: "High-twist virgin wool drapes cleanly from the forward pleats. Easily the best wide-leg trouser I own.",
  },
  {
    id: "rev-5",
    productId: "poplin-oversized-shirt",
    author: "Andrea L.",
    location: "Quezon City",
    rating: 5,
    fit: "large",
    sizePurchased: "S",
    heightCm: 165,
    verified: true,
    date: "September 2026",
    title: "Crisp, papery Japanese cotton",
    body: "Holds its architectural shape away from the body without feeling stiff. Intentionally oversized—my usual S has a relaxed editorial proportion.",
  },
  {
    id: "rev-6",
    productId: "heavyweight-organic-tee",
    author: "Paolo V.",
    location: "Pasig City",
    rating: 5,
    fit: "true",
    sizePurchased: "L",
    heightCm: 180,
    verified: true,
    date: "September 2026",
    title: "Collar stays crisp wash after wash",
    body: "310gsm weight makes this drape like a tailored top rather than an undershirt. Ordered two more in Carbon Black.",
  },
  {
    id: "rev-7",
    productId: "sculpted-leather-tote",
    author: "bianca M.",
    location: "Rockwell, Makati",
    rating: 5,
    fit: "true",
    sizePurchased: "OS",
    verified: true,
    date: "October 2026",
    title: "Fits my 16-inch MacBook effortlessly",
    body: "The vegetable-tanned calfskin stands upright on its own and already has a subtle warm patina after three weeks.",
  },
];

export function getReviewsForProduct(
  productId: string,
  customReviews: ProductReview[] = []
): ProductReview[] {
  const userForProduct = customReviews.filter((r) => r.productId === productId);
  const seeded = INITIAL_REVIEWS.filter((r) => r.productId === productId);

  if (seeded.length > 0 || userForProduct.length > 0) {
    return [...userForProduct, ...seeded];
  }

  // Fallback editorial client feedback for catalog completeness
  return [
    {
      id: `default-${productId}-1`,
      productId,
      author: "Clarisse N.",
      location: "Makati City",
      rating: 5,
      fit: "true",
      sizePurchased: "S",
      heightCm: 166,
      verified: true,
      date: "October 2026",
      title: "Refined hand-feel and exact proportion",
      body: "Packaging arrived in an archival garment cover within 24 hours in Metro Manila. Fabric weight and seam finishing rival European flagship houses.",
    },
    {
      id: `default-${productId}-2`,
      productId,
      author: "Lorenzo G.",
      location: "BGC, Taguig",
      rating: 4,
      fit: "true",
      sizePurchased: "M",
      heightCm: 175,
      verified: true,
      date: "September 2026",
      title: "True to size with clean drape",
      body: "Followed the Size & Fit Guide and the fit is spot-on. Minimalist, understated, and easy to pair across my wardrobe.",
    },
  ];
}

export function computeFitScore(reviews: ProductReview[]): number {
  // Returns 0 (Runs Small) -> 50 (True to Size) -> 100 (Runs Large)
  if (reviews.length === 0) return 50;
  const total = reviews.reduce((sum, r) => {
    if (r.fit === "small") return sum + 15;
    if (r.fit === "large") return sum + 85;
    return sum + 50;
  }, 0);
  return Math.round(total / reviews.length);
}
