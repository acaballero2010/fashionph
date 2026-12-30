"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, ArrowRight } from "lucide-react";
import { LOOKBOOK_ENTRIES } from "@/data/catalog";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";

export default function LookbookPage() {
  const { openQuickBuy } = useStore();

  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            COLLECTION 04 — VISUAL ARCHIVE
          </p>
          <h1 className="mt-3 text-display-hero text-[#111110]">
            Still Form Lookbook
          </h1>
          <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#6B6B66]">
            Photographed in natural daylight. Tap any garment marker on the
            editorial plates below to inspect composition notes and shop the
            piece directly.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 space-y-24">
        {LOOKBOOK_ENTRIES.map((look, index) => (
          <motion.article
            key={look.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
          >
            <div
              className={`lg:col-span-7 ${
                index % 2 === 1 ? "lg:order-2" : ""
              }`}
            >
              <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full overflow-hidden bg-[#F1F0EC]">
                <Image
                  src={look.image}
                  alt={look.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
                {look.hotspots.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                    onClick={() => openQuickBuy(hs.productId)}
                    aria-label={`Shop ${hs.label}`}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center cursor-pointer"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#111110] shadow-md transition-transform group-hover:scale-110">
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`lg:col-span-5 ${
                index % 2 === 1 ? "lg:order-1 lg:pr-8" : "lg:pl-8"
              }`}
            >
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
                {look.lookNumber} — {look.season}
              </p>
              <h2 className="mt-2 text-display-section text-[#111110]">
                {look.title}
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#6B6B66]">
                {look.caption}
              </p>

              <div className="mt-8 border-t border-[#E5E5E0] pt-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66] mb-3">
                  STYLED PIECES
                </p>
                <div className="space-y-2">
                  {look.hotspots.map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => openQuickBuy(hs.productId)}
                      className="flex min-h-[44px] w-full items-center justify-between border border-[#E5E5E0] px-4 text-xs text-[#111110] hover:border-[#111110] transition-colors cursor-pointer"
                    >
                      <span>{hs.label}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-[#6B6B66]">
                        Quick Buy
                        <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.article>
        ))}

        <div className="border-t border-[#E5E5E0] pt-14 text-center">
          <Button variant="primary" size="lg" asChild>
            <Link href="/shop">Shop Complete AW26 Collection</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
