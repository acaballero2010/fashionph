"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import {
  HERO_CAMPAIGN,
  PRODUCTS,
  LOOKBOOK_ENTRIES,
  JOURNAL_ENTRIES,
  CollectionSlug,
} from "@/data/catalog";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

const HOME_TABS: Exclude<CollectionSlug, "All">[] = [
  "New Arrivals",
  "Outerwear",
  "Essentials",
  "Accessories",
];

function ParallaxBanner() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section
      ref={ref}
      className="relative h-[68svh] min-h-[480px] max-h-[720px] w-full overflow-hidden bg-[#111110]"
    >
      <motion.div style={{ y }} className="absolute inset-x-0 -top-16 -bottom-16">
        <Image
          src={HERO_CAMPAIGN.secondaryBanner}
          alt="Atelier NŌR Autumn Winter 26 campaign study"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/70 via-[#111110]/30 to-[#111110]/20" />

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 sm:px-8 lg:px-12 pb-14 sm:pb-20 text-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/80">
            ATELIER PROVENANCE
          </p>
          <h2 className="mt-3 text-display-section text-white">
            Biella Wool. Kyoto Poplin. Porto Tailoring.
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/85">
            Every silhouette begins with an unhurried material brief—traceable
            extrafine merino, 22-momme mulberry silk, and 310gsm organic cotton
            cut without synthetic interlinings.
          </p>
          <div className="mt-7">
            <Button variant="outlineLight" asChild>
              <Link href="/journal">
                <span>Read the Material Journal</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function HomeClient() {
  const { openQuickBuy } = useStore();
  const [activeTab, setActiveTab] =
    React.useState<Exclude<CollectionSlug, "All">>("New Arrivals");
  const [activeHotspotId, setActiveHotspotId] = React.useState<string | null>(
    null
  );

  const filteredProducts = React.useMemo(
    () =>
      PRODUCTS.filter((p) => p.collections.includes(activeTab)).slice(0, 4),
    [activeTab]
  );

  const [look1, look2, look3, look4] = LOOKBOOK_ENTRIES;

  return (
    <div className="flex flex-col">
      {/* 1. Full-Bleed Campaign Hero */}
      <section className="relative h-[92svh] min-h-[620px] max-h-[960px] w-full overflow-hidden bg-[#111110]">
        <motion.div
          initial={{ scale: 1.05, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={HERO_CAMPAIGN.image}
            alt="ATELIER NŌR Autumn Winter 26 Campaign — Still Form"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>

        {/* WCAG-Compliant Editorial Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/70 via-[#111110]/25 to-[#111110]/35" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 sm:px-8 lg:px-12 pb-14 sm:pb-20 pt-24 text-white">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/85">
              {HERO_CAMPAIGN.eyebrow}
            </p>
            <h1 className="mt-3 text-display-hero text-white">
              {HERO_CAMPAIGN.title}
            </h1>
            <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-white/85">
              {HERO_CAMPAIGN.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white text-[#111110] border-white hover:bg-[#F7F6F3]"
                asChild
              >
                <Link href="/shop">Shop Collection</Link>
              </Button>
              <Button variant="outlineLight" size="lg" asChild>
                <Link href="/lookbook">View Lookbook</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Collection Grid with Animated Tab Underline */}
      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-[#E5E5E0] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
              CURATED EDIT
            </p>
            <h2 className="mt-2 text-display-section text-[#111110]">
              Collection 04
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter featured collection"
            className="flex flex-wrap items-center gap-1 sm:gap-6 -mb-[25px]"
          >
            {HOME_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "relative min-h-[44px] px-2 sm:px-0 pb-6 pt-2 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer",
                    active
                      ? "text-[#111110] font-medium"
                      : "text-[#6B6B66] hover:text-[#111110]"
                  )}
                >
                  {tab}
                  {active && (
                    <motion.span
                      layoutId="home-collection-underline"
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#111110]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {filteredProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 2} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Button variant="outline" size="lg" asChild>
            <Link href={`/shop?collection=${encodeURIComponent(activeTab)}`}>
              <span>Explore All {activeTab}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
      </section>

      {/* 3. Asymmetrical Editorial Lookbook with Shop-the-Look Hotspot Pins */}
      <section className="border-y border-[#E5E5E0] bg-[#F7F6F3] py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-12">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
                SHOP THE LOOK
              </p>
              <h2 className="mt-2 text-display-section text-[#111110]">
                Editorial Lookbook
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#6B6B66]">
              Select any marker on the lookbook plates to inspect fabric notes
              and quick-add the styled garment.
            </p>
          </div>

          {/* Asymmetrical Bento Magazine Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Full-Height Portrait Plate (Look 01) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col"
            >
              <div className="relative aspect-[3/4] lg:aspect-auto lg:h-full min-h-[460px] w-full overflow-hidden bg-[#ECEBE6]">
                <Image
                  src={look1.image}
                  alt={look1.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111110]/55 via-transparent to-transparent pointer-events-none" />

                {/* Interactive Hotspot Pins */}
                {look1.hotspots.map((hs) => (
                  <div
                    key={hs.id}
                    style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                  >
                    <button
                      type="button"
                      onClick={() => openQuickBuy(hs.productId)}
                      onMouseEnter={() => setActiveHotspotId(hs.id)}
                      onMouseLeave={() => setActiveHotspotId(null)}
                      aria-label={`Shop ${hs.label}`}
                      className="group relative flex h-11 w-11 items-center justify-center cursor-pointer"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#111110] shadow-md transition-transform duration-200 group-hover:scale-110">
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </button>
                    {activeHotspotId === hs.id && (
                      <div className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap bg-white px-3 py-1.5 text-[11px] text-[#111110] shadow-lg border border-[#E5E5E0]">
                        {hs.label}
                      </div>
                    )}
                  </div>
                ))}

                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/80">
                    {look1.lookNumber} — {look1.season}
                  </p>
                  <h3 className="mt-1 font-[var(--font-editorial)] text-3xl font-light">
                    {look1.title}
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs text-white/85">
                    {look1.caption}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Split 2-Up Portraits + Wide Editorial Feature */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[look2, look3].map((look) => (
                  <motion.div
                    key={look.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col bg-white border border-[#E5E5E0]"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECEBE6]">
                      <Image
                        src={look.image}
                        alt={look.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover"
                      />
                      {look.hotspots.map((hs) => (
                        <div
                          key={hs.id}
                          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                        >
                          <button
                            type="button"
                            onClick={() => openQuickBuy(hs.productId)}
                            onMouseEnter={() => setActiveHotspotId(hs.id)}
                            onMouseLeave={() => setActiveHotspotId(null)}
                            aria-label={`Shop ${hs.label}`}
                            className="group flex h-11 w-11 items-center justify-center cursor-pointer"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#111110] shadow-md transition-transform duration-200 group-hover:scale-110">
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </span>
                          </button>
                          {activeHotspotId === hs.id && (
                            <div className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap bg-white px-3 py-1.5 text-[11px] text-[#111110] shadow-lg border border-[#E5E5E0]">
                              {hs.label}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                        {look.lookNumber}
                      </p>
                      <h3 className="mt-1 text-display-card text-[#111110]">
                        {look.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => openQuickBuy(look.hotspots[0].productId)}
                        className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#111110] hover:underline cursor-pointer min-h-[36px]"
                      >
                        <span>Shop Piece</span>
                        <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Wide Split Editorial Block (Look 04) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 sm:grid-cols-12 bg-white border border-[#E5E5E0]"
              >
                <div className="relative aspect-[4/3] sm:aspect-auto sm:col-span-7 overflow-hidden bg-[#ECEBE6] min-h-[240px]">
                  <Image
                    src={look4.image}
                    alt={look4.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 35vw"
                    className="object-cover"
                  />
                  {look4.hotspots.map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                      onClick={() => openQuickBuy(hs.productId)}
                      aria-label={`Shop ${hs.label}`}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center cursor-pointer"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#111110] shadow-md transition-transform duration-200 group-hover:scale-110">
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </button>
                  ))}
                </div>
                <div className="sm:col-span-5 flex flex-col justify-between p-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                      {look4.lookNumber} — FEATURED DROP
                    </p>
                    <h3 className="mt-2 text-display-card text-[#111110]">
                      {look4.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#6B6B66]">
                      {look4.caption}
                    </p>
                  </div>
                  <div className="mt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openQuickBuy(look4.hotspots[0].productId)}
                    >
                      Quick Buy
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Scroll-Storytelling Parallax Campaign Banner */}
      <ParallaxBanner />

      {/* 5. Editorial Journal Preview */}
      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#E5E5E0] pb-6 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
              THE JOURNAL
            </p>
            <h2 className="mt-2 text-display-section text-[#111110]">
              Material & Form
            </h2>
          </div>
          <Link
            href="/journal"
            className="inline-flex min-h-[44px] items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#111110] hover:underline"
          >
            <span>All Stories</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {JOURNAL_ENTRIES.map((story) => (
            <motion.article
              key={story.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col"
            >
              <Link
                href={`/journal#${story.id}`}
                className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F0EC]"
              >
                <Image
                  src={story.image}
                  alt={story.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </Link>
              <div className="mt-4 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
                <span>{story.issue}</span>
                <span aria-hidden="true">/</span>
                <span>{story.category}</span>
                <span aria-hidden="true">/</span>
                <span>{story.readTime}</span>
              </div>
              <Link
                href={`/journal#${story.id}`}
                className="mt-2 text-display-card text-[#111110] group-hover:underline"
              >
                {story.title}
              </Link>
              <p className="mt-2 text-sm leading-relaxed text-[#6B6B66] line-clamp-2">
                {story.excerpt}
              </p>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
