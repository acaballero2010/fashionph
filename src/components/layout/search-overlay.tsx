"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowUpRight } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { useStore } from "@/context/store-context";
import { formatPrice } from "@/lib/utils";

const SUGGESTED_QUERIES = ["Merino Wool", "Overcoat", "Silk", "Linen", "Tote"];

export function SearchOverlay() {
  const { isSearchOpen, setSearchOpen, currency } = useStore();
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSearchOpen, setSearchOpen]);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Search catalog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-[#111110]/35 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full bg-white border-b border-[#E5E5E0] shadow-xl"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-6">
              <div className="flex items-center gap-4 border-b border-[#111110] pb-3">
                <Search className="h-4 w-4 text-[#6B6B66]" strokeWidth={1.5} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search garments, fabrics, or SKUs..."
                  className="w-full bg-transparent text-base sm:text-lg text-[#111110] placeholder:text-[#6B6B66] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="flex h-11 w-11 items-center justify-center text-[#111110] hover:bg-[#F7F6F3] cursor-pointer -mr-2"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mr-2">
                  Suggested:
                </span>
                {SUGGESTED_QUERIES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="min-h-[36px] px-3 text-xs border border-[#E5E5E0] text-[#111110] hover:border-[#111110] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66]">
                    {query.trim()
                      ? `${results.length} Result${results.length === 1 ? "" : "s"}`
                      : "Featured Pieces"}
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setSearchOpen(false)}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-[#111110] hover:underline"
                  >
                    View Full Collection
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                </div>

                {results.length === 0 ? (
                  <p className="py-10 text-sm text-[#6B6B66]">
                    No pieces matched &ldquo;{query}&rdquo;. Try searching for
                    Merino, Silk, Linen, or Outerwear.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pb-2">
                    {results.slice(0, 4).map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.id}`}
                        onClick={() => setSearchOpen(false)}
                        className="group block"
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F0EC]">
                          <Image
                            src={product.colors[0].image}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 50vw, 25vw"
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                        <p className="mt-2.5 text-sm text-[#111110] group-hover:underline">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs tabular-nums text-[#6B6B66]">
                          {formatPrice(product.price, currency)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
