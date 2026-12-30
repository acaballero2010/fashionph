"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store-context";
import { formatPrice } from "@/lib/utils";

export function ShoppingBagDrawer() {
  const {
    cart,
    currency,
    isBagOpen,
    setBagOpen,
    cartCount,
    cartSubtotal,
    freeShippingThreshold,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - cartSubtotal
  );
  const progressPercent = Math.min(
    100,
    Math.round((cartSubtotal / freeShippingThreshold) * 100)
  );

  return (
    <Drawer
      open={isBagOpen}
      onClose={() => setBagOpen(false)}
      title={`Shopping Bag (${cartCount})`}
      subtitle="Complimentary archival garment packaging"
      footer={
        cart.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#6B6B66]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {remainingForFreeShipping === 0
                    ? "Complimentary"
                    : formatPrice(250, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-medium text-[#111110] pt-2 border-t border-[#E5E5E0]">
                <span className="uppercase tracking-[0.14em] text-xs">
                  Subtotal
                </span>
                <span className="tabular-nums">
                  {formatPrice(cartSubtotal, currency)}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              asChild
              onClick={() => setBagOpen(false)}
            >
              <Link href="/checkout">
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </Button>
            <p className="text-center text-[11px] text-[#6B6B66]">
              GCash, Maya, Card, COD & 0% installment accepted. 30-day returns.
            </p>
          </div>
        ) : undefined
      }
    >
      {/* Free Shipping Progress Bar */}
      <div className="mb-6 bg-[#F7F6F3] p-4 border border-[#E5E5E0]">
        <div className="flex items-center justify-between text-xs mb-2">
          {remainingForFreeShipping === 0 ? (
            <span className="text-[#111110] font-medium">
              Complimentary express shipping unlocked
            </span>
          ) : (
            <span className="text-[#6B6B66]">
              Add{" "}
              <strong className="text-[#111110] font-medium tabular-nums">
                {formatPrice(remainingForFreeShipping, currency)}
              </strong>{" "}
              for complimentary express shipping
            </span>
          )}
          <span className="tabular-nums text-[11px] text-[#6B6B66]">
            {progressPercent}%
          </span>
        </div>
        <div className="h-[2px] w-full bg-[#E5E5E0] overflow-hidden">
          <div
            className="h-full bg-[#111110] transition-transform duration-500 ease-out origin-left"
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="font-[var(--font-editorial)] text-2xl text-[#111110]">
            Your bag is empty
          </p>
          <p className="mt-2 text-xs text-[#6B6B66] max-w-[240px]">
            Explore Collection 04 — Still Form for architectural tailoring and
            natural-fiber essentials.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            asChild
            onClick={() => setBagOpen(false)}
          >
            <Link href="/shop">Explore Collection</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-[#E5E5E0]">
          {cart.map((item) => (
            <li key={item.key} className="flex gap-4 py-5 first:pt-0">
              <Link
                href={`/products/${item.productId}`}
                onClick={() => setBagOpen(false)}
                className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-[#F1F0EC]"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={() => setBagOpen(false)}
                      className="text-sm font-normal text-[#111110] hover:underline leading-snug"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-8 w-8 -mr-2 -mt-1 items-center justify-center text-[#6B6B66] hover:text-[#111110] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-xs text-[#6B6B66]">
                    <span
                      className="inline-block h-2.5 w-2.5 border border-[#E5E5E0]"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span>{item.colorName}</span>
                    <span aria-hidden="true">/</span>
                    <span className="tabular-nums">Size {item.size}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center border border-[#E5E5E0]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, -1)}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center text-[#111110] hover:bg-[#F7F6F3] cursor-pointer"
                    >
                      <Minus className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                    <span className="w-8 text-center text-xs tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, 1)}
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center text-[#111110] hover:bg-[#F7F6F3] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                  </div>

                  <span className="text-sm tabular-nums text-[#111110]">
                    {formatPrice(item.price * item.quantity, currency)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
