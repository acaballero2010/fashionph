"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store-context";
import { formatPrice, cn } from "@/lib/utils";
import { Product, SizeOption } from "@/data/catalog";

function QuickBuyContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart, currency } = useStore();
  const [colorIdx, setColorIdx] = React.useState(0);
  const [selectedSize, setSelectedSize] = React.useState<SizeOption | null>(
    () => product.sizes.find((s) => s.inStock)?.size ?? null
  );

  const activeColor = product.colors[colorIdx] ?? product.colors[0];

  const handleAdd = () => {
    if (!selectedSize) return;
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      colorName: activeColor.name,
      colorHex: activeColor.hex,
      size: selectedSize,
      image: activeColor.image,
    });
    onClose();
  };

  return (
    <div className="space-y-6">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F0EC]">
        <Image
          src={activeColor.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, 400px"
          className="object-cover"
        />
      </div>

      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-[var(--font-editorial)] text-2xl font-normal text-[#111110]">
              {product.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#6B6B66]">
              {product.composition}
            </p>
          </div>
          <p className="text-sm tabular-nums font-medium text-[#111110] pt-1">
            {formatPrice(product.price, currency)}
          </p>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#6B6B66]">
          {product.description}
        </p>
      </div>

      {/* Color Selector */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-2">
          Color: <span className="text-[#111110]">{activeColor.name}</span>
        </p>
        <div className="flex items-center gap-2">
          {product.colors.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setColorIdx(idx)}
              aria-label={`Select color ${c.name}`}
              className={cn(
                "flex h-11 w-11 items-center justify-center border transition-colors cursor-pointer",
                idx === colorIdx
                  ? "border-[#111110]"
                  : "border-[#E5E5E0] hover:border-[#6B6B66]"
              )}
            >
              <span
                className="h-5 w-5 border border-black/10"
                style={{ backgroundColor: c.hex }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Size Selector */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-2">
          Select Size
        </p>
        <div className="grid grid-cols-5 gap-2">
          {product.sizes.map((s) => (
            <button
              key={s.size}
              type="button"
              disabled={!s.inStock}
              onClick={() => setSelectedSize(s.size)}
              className={cn(
                "h-11 text-xs tabular-nums border transition-colors cursor-pointer",
                !s.inStock &&
                  "opacity-35 line-through cursor-not-allowed border-[#E5E5E0]",
                s.inStock &&
                  selectedSize === s.size &&
                  "border-[#111110] bg-[#111110] text-white",
                s.inStock &&
                  selectedSize !== s.size &&
                  "border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
              )}
            >
              {s.size}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-2 border-t border-[#E5E5E0]">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!selectedSize}
          onClick={handleAdd}
        >
          {selectedSize
            ? `Add to Bag — ${formatPrice(product.price, currency)}`
            : "Sold Out"}
        </Button>
        <Link
          href={`/products/${product.id}`}
          onClick={onClose}
          className="flex min-h-[44px] items-center justify-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] hover:text-[#111110]"
        >
          <span>View Full Garment Details</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  );
}

export function QuickBuyDrawer() {
  const { quickBuyProduct, closeQuickBuy } = useStore();

  return (
    <Drawer
      open={Boolean(quickBuyProduct)}
      onClose={closeQuickBuy}
      title="Shop the Look"
      subtitle={quickBuyProduct?.sku}
    >
      {quickBuyProduct && (
        <QuickBuyContent
          key={quickBuyProduct.id}
          product={quickBuyProduct}
          onClose={closeQuickBuy}
        />
      )}
    </Drawer>
  );
}
