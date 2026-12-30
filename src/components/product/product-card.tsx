"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Check } from "lucide-react";
import { Product, SizeOption } from "@/data/catalog";
import { useStore } from "@/context/store-context";
import { cn, formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, currency } = useStore();
  const [activeColorIdx, setActiveColorIdx] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  const [loadedPrimary, setLoadedPrimary] = React.useState(false);
  const [justAddedSize, setJustAddedSize] = React.useState<SizeOption | null>(
    null
  );

  const activeColor = product.colors[activeColorIdx] ?? product.colors[0];
  const wishlisted = isWishlisted(product.id);
  const isSoldOut = product.status === "Sold Out";

  const handleQuickAdd = (e: React.MouseEvent, size: SizeOption) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        colorName: activeColor.name,
        colorHex: activeColor.hex,
        size,
        image: activeColor.image,
      },
      true
    );
    setJustAddedSize(size);
    setTimeout(() => setJustAddedSize(null), 1400);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Frame (Strict 3:4 Aspect Ratio) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F0EC]">
        {!loadedPrimary && (
          <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />
        )}

        <Link
          href={`/products/${product.id}`}
          className="block h-full w-full"
          aria-label={product.name}
        >
          {/* Primary Front Image */}
          <Image
            src={activeColor.image}
            alt={`${product.name} in ${activeColor.name}`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onLoad={() => setLoadedPrimary(true)}
            className={cn(
              "object-cover transition-opacity duration-500 ease-out",
              loadedPrimary ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Alternate Angle / Fabric Detail Cross-Fade on Hover */}
          <Image
            src={activeColor.hoverImage}
            alt={`${product.name} alternate view`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover transition-opacity duration-500 ease-out",
              isHovered ? "opacity-100" : "opacity-0"
            )}
          />
        </Link>

        {/* Minimal Status Tag */}
        {product.status && (
          <span
            className={cn(
              "pointer-events-none absolute top-3 left-3 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] font-medium",
              product.status === "Sold Out"
                ? "bg-[#111110]/80 text-white"
                : "bg-white/92 text-[#111110]"
            )}
          >
            {product.status}
          </span>
        )}

        {/* Wishlist Button (44x44px tap target) */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className="absolute top-1 right-1 flex h-11 w-11 items-center justify-center text-[#111110] transition-opacity hover:opacity-70 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center bg-white/80 backdrop-blur-xs">
            <Heart
              className={cn(
                "h-3.5 w-3.5 transition-colors",
                wishlisted ? "fill-[#111110] text-[#111110]" : "text-[#111110]"
              )}
              strokeWidth={1.5}
            />
          </span>
        </button>

        {/* Slide-up Quick Add Size Bar (Desktop Hover / Focus-Within) */}
        {!isSoldOut && (
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 z-10 hidden sm:block bg-white/94 backdrop-blur-md border-t border-[#E5E5E0] px-2 py-2 transition-all duration-300 ease-out",
              isHovered
                ? "translate-y-0 opacity-100"
                : "translate-y-full opacity-0 pointer-events-none group-focus-within:translate-y-0 group-focus-within:opacity-100 group-focus-within:pointer-events-auto"
            )}
          >
            <p className="mb-1 text-center text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
              Quick Add
            </p>
            <div className="flex items-center justify-center gap-0.5">
              {product.sizes.map((s) => (
                <button
                  key={s.size}
                  type="button"
                  disabled={!s.inStock}
                  onClick={(e) => handleQuickAdd(e, s.size)}
                  className={cn(
                    "flex min-h-[44px] flex-1 items-center justify-center text-[11px] tabular-nums transition-colors cursor-pointer",
                    s.inStock
                      ? "text-[#111110] hover:bg-[#111110] hover:text-white"
                      : "text-[#6B6B66]/45 line-through cursor-not-allowed"
                  )}
                >
                  {justAddedSize === s.size ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    s.size
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Product Metadata */}
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/products/${product.id}`}
            className="text-[13px] sm:text-sm font-normal text-[#111110] leading-snug hover:underline"
          >
            {product.name}
          </Link>
          <span className="shrink-0 text-[13px] sm:text-sm tabular-nums text-[#111110]">
            {formatPrice(product.price, currency)}
          </span>
        </div>

        <p className="text-xs text-[#6B6B66] line-clamp-1">{product.material}</p>

        {/* Live Color Swatches (Accessible 44x44px tap area around crisp dot) */}
        <div className="mt-0.5 flex items-center -ml-2">
          {product.colors.map((color, idx) => (
            <button
              key={color.name}
              type="button"
              onClick={() => setActiveColorIdx(idx)}
              aria-label={`View ${product.name} in ${color.name}`}
              title={color.name}
              className="flex h-11 w-9 items-center justify-center cursor-pointer"
            >
              <span
                className={cn(
                  "h-3.5 w-3.5 rounded-full border border-black/15 transition-transform",
                  idx === activeColorIdx
                    ? "ring-1 ring-[#111110] ring-offset-2 scale-105"
                    : "opacity-80 hover:opacity-100"
                )}
                style={{ backgroundColor: color.hex }}
              />
            </button>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
