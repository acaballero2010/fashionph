"use client";

import * as React from "react";
import { Star, Check, Plus, Minus } from "lucide-react";
import { Product, SizeOption } from "@/data/catalog";
import {
  ProductReview,
  FitVerdict,
  getReviewsForProduct,
  computeFitScore,
} from "@/data/reviews";
import { Button } from "@/components/ui/button";
import {
  fetchReviewsFromFirestore,
  saveReviewToFirestore,
} from "@/lib/firestore-service";
import { cn } from "@/lib/utils";

interface ProductReviewsProps {
  product: Product;
}

export function ProductReviews({ product }: ProductReviewsProps) {
  const [customReviews, setCustomReviews] = React.useState<ProductReview[]>([]);
  const [showForm, setShowForm] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  // Review Form State
  const [rating, setRating] = React.useState(5);
  const [fit, setFit] = React.useState<FitVerdict>("true");
  const [sizePurchased, setSizePurchased] = React.useState<SizeOption>(
    product.sizes[0]?.size ?? "M"
  );
  const [author, setAuthor] = React.useState("");
  const [location, setLocation] = React.useState("Makati City");
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");

  // Hydrate saved user reviews from localStorage + Firestore
  React.useEffect(() => {
    let active = true;
    const id = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem("nor_reviews_v1");
        if (raw && active) setCustomReviews(JSON.parse(raw));
      } catch {
        // ignore
      }
      void fetchReviewsFromFirestore(product.id).then((remote) => {
        if (!active || remote.length === 0) return;
        setCustomReviews((prev) => {
          const seen = new Set(prev.map((r) => r.title + r.author));
          const merged = [...prev];
          for (const r of remote) {
            if (!seen.has(r.title + r.author)) merged.unshift(r);
          }
          return merged;
        });
      });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [product.id]);

  const reviews = React.useMemo(
    () => getReviewsForProduct(product.id, customReviews),
    [product.id, customReviews]
  );

  const avgRating = React.useMemo(() => {
    if (reviews.length === 0) return 5;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews]);

  const fitScore = React.useMemo(() => computeFitScore(reviews), [reviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !body.trim()) return;

    const newReview: ProductReview = {
      id: `user-${Date.now()}`,
      productId: product.id,
      author: author.trim(),
      location: location.trim() || "Philippines",
      rating,
      fit,
      sizePurchased,
      verified: true,
      date: "Just now",
      title: title.trim(),
      body: body.trim(),
    };

    const next = [newReview, ...customReviews];
    setCustomReviews(next);
    void saveReviewToFirestore(newReview);
    try {
      window.localStorage.setItem("nor_reviews_v1", JSON.stringify(next));
    } catch {
      // ignore
    }

    setAuthor("");
    setTitle("");
    setBody("");
    setShowForm(false);
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 lg:py-24 border-t border-[#E5E5E0]">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Summary + Fit Consensus Bar */}
        <div className="lg:col-span-4 space-y-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
              CLIENT FEEDBACK
            </p>
            <h2 className="mt-2 text-display-section text-[#111110]">
              Reviews & Fit
            </h2>
          </div>

          <div className="flex items-baseline gap-4 border-y border-[#E5E5E0] py-5">
            <span className="font-[var(--font-editorial)] text-5xl tabular-nums text-[#111110]">
              {avgRating.toFixed(1)}
            </span>
            <div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-3.5 w-3.5",
                      i < Math.round(avgRating)
                        ? "fill-[#111110] text-[#111110]"
                        : "text-[#E5E5E0]"
                    )}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-[#6B6B66] tabular-nums">
                Based on {reviews.length} verified client{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          {/* Editorial Fit Consensus Bar */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
              <span className="text-[#6B6B66]">Fit Consensus</span>
              <span className="text-[#111110] font-medium">
                {fitScore < 38
                  ? "Runs Small"
                  : fitScore > 62
                  ? "Runs Large"
                  : "True to Size"}
              </span>
            </div>

            <div className="relative h-1.5 w-full bg-[#E5E5E0]">
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 bg-[#111110] border-2 border-white shadow"
                style={{ left: `${fitScore}%` }}
              />
            </div>

            <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] text-[#6B6B66]">
              <span>Runs Small</span>
              <span>True to Size</span>
              <span>Runs Large</span>
            </div>
          </div>

          <div className="pt-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? (
                <>
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Close Review Form</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Write a Review</span>
                </>
              )}
            </Button>

            {submitted && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-[#111110]">
                <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Thank you. Your review has been published.</span>
              </p>
            )}
          </div>
        </div>

        {/* Right: Review Form (when open) + Review List */}
        <div className="lg:col-span-8 space-y-8">
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="border border-[#111110] bg-[#F7F6F3] p-6 space-y-5"
            >
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
                Share Your Fit & Fabric Impressions
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Rating */}
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5">
                    Rating
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="flex h-10 w-9 items-center justify-center cursor-pointer"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            star <= rating
                              ? "fill-[#111110] text-[#111110]"
                              : "text-[#6B6B66]/40"
                          )}
                          strokeWidth={1.5}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fit */}
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5">
                    How did it fit?
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: "small", label: "Small" },
                        { id: "true", label: "True" },
                        { id: "large", label: "Large" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFit(opt.id)}
                        className={cn(
                          "h-10 border text-[11px] transition-colors cursor-pointer",
                          fit === opt.id
                            ? "border-[#111110] bg-[#111110] text-white"
                            : "border-[#E5E5E0] bg-white text-[#111110]"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Purchased */}
                <div>
                  <label
                    htmlFor="review-size"
                    className="block text-[10px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                  >
                    Size Purchased
                  </label>
                  <select
                    id="review-size"
                    value={sizePurchased}
                    onChange={(e) =>
                      setSizePurchased(e.target.value as SizeOption)
                    }
                    className="h-10 w-full border border-[#E5E5E0] bg-white px-3 text-xs text-[#111110] focus:border-[#111110] focus:outline-none"
                  >
                    {product.sizes.map((s) => (
                      <option key={s.size} value={s.size}>
                        {s.size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your Name (e.g. Marco R.)"
                  className="h-11 border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City (e.g. Makati City)"
                  className="h-11 border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
                />
              </div>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Review headline"
                className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
              />

              <textarea
                required
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share notes on drape, fabric weight, and sizing..."
                className="w-full border border-[#E5E5E0] bg-white p-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
              />

              <Button type="submit" variant="primary">
                Publish Review
              </Button>
            </form>
          )}

          {/* Reviews List */}
          <ul className="divide-y divide-[#E5E5E0] border-t border-[#E5E5E0]">
            {reviews.map((rev) => (
              <li key={rev.id} className="py-6 first:pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-3 w-3",
                            i < rev.rating
                              ? "fill-[#111110] text-[#111110]"
                              : "text-[#E5E5E0]"
                          )}
                          strokeWidth={1.5}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-[#111110]">
                      {rev.author}
                    </span>
                    <span className="text-[11px] text-[#6B6B66]">
                      {rev.location}
                    </span>
                    {rev.verified && (
                      <span className="border border-[#E5E5E0] bg-[#F7F6F3] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#6B6B66]">
                        Verified
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#6B6B66]">{rev.date}</span>
                </div>

                <h3 className="mt-3 text-sm font-medium text-[#111110]">
                  {rev.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6B6B66]">
                  {rev.body}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#6B6B66] tabular-nums">
                  <span>Size Purchased: {rev.sizePurchased}</span>
                  <span>
                    Fit:{" "}
                    {rev.fit === "small"
                      ? "Runs Small"
                      : rev.fit === "large"
                      ? "Runs Large"
                      : "True to Size"}
                  </span>
                  {rev.heightCm && <span>Height: {rev.heightCm} cm</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
