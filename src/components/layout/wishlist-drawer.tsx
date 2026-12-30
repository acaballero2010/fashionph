"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/data/catalog";
import { useStore } from "@/context/store-context";
import { formatPrice } from "@/lib/utils";

export function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
    currency,
  } = useStore();

  const savedProducts = React.useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  return (
    <Drawer
      open={isWishlistOpen}
      onClose={() => setWishlistOpen(false)}
      title={`Saved Pieces (${savedProducts.length})`}
      subtitle="Your curated archive"
    >
      {savedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="font-[var(--font-editorial)] text-2xl text-[#111110]">
            No saved pieces yet
          </p>
          <p className="mt-2 text-xs text-[#6B6B66] max-w-[240px]">
            Tap the heart icon on any garment to curate your personal wardrobe
            edit.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            asChild
            onClick={() => setWishlistOpen(false)}
          >
            <Link href="/shop">Browse Collection</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-[#E5E5E0]">
          {savedProducts.map((product) => {
            const firstAvailableSize = product.sizes.find((s) => s.inStock);
            return (
              <li key={product.id} className="flex gap-4 py-5 first:pt-0">
                <Link
                  href={`/products/${product.id}`}
                  onClick={() => setWishlistOpen(false)}
                  className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-[#F1F0EC]"
                >
                  <Image
                    src={product.colors[0].image}
                    alt={product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${product.id}`}
                        onClick={() => setWishlistOpen(false)}
                        className="text-sm text-[#111110] hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-xs tabular-nums text-[#6B6B66]">
                        {formatPrice(product.price, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex h-8 w-8 -mr-2 items-center justify-center text-[#6B6B66] hover:text-[#111110] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="mt-3">
                    {firstAvailableSize ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          addToCart({
                            productId: product.id,
                            name: product.name,
                            price: product.price,
                            colorName: product.colors[0].name,
                            colorHex: product.colors[0].hex,
                            size: firstAvailableSize.size,
                            image: product.colors[0].image,
                          });
                          setWishlistOpen(false);
                        }}
                      >
                        Add to Bag ({firstAvailableSize.size})
                      </Button>
                    ) : (
                      <span className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B66]">
                        Currently Sold Out
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}
