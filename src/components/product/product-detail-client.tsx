"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Ruler, Check, ChevronRight, ZoomIn, Bell } from "lucide-react";
import { Product, SizeOption, getProductById } from "@/data/catalog";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SizeGuideDrawer } from "@/components/product/size-guide-drawer";
import { ImageLightbox } from "@/components/product/image-lightbox";
import { ProductReviews } from "@/components/product/product-reviews";
import { ProductCard } from "@/components/product/product-card";
import { saveWaitlistToFirestore } from "@/lib/firestore-service";
import { cn, formatPrice } from "@/lib/utils";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isWishlisted, currency } = useStore();
  const [activeColorIdx, setActiveColorIdx] = React.useState(0);
  const [selectedSize, setSelectedSize] = React.useState<SizeOption | null>(
    () => product.sizes.find((s) => s.inStock)?.size ?? null
  );
  const [sizeGuideOpen, setSizeGuideOpen] = React.useState(false);
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);
  const [addedFeedback, setAddedFeedback] = React.useState(false);
  const [mobileSlide, setMobileSlide] = React.useState(0);
  const [waitlistEmail, setWaitlistEmail] = React.useState("");
  const [waitlistJoined, setWaitlistJoined] = React.useState(false);
  const carouselRef = React.useRef<HTMLDivElement>(null);

  const activeColor = product.colors[activeColorIdx] ?? product.colors[0];
  const gallery = activeColor.gallery;
  const wishlisted = isWishlisted(product.id);
  const isSoldOut = product.status === "Sold Out" || !selectedSize;

  const completeTheLook = React.useMemo(
    () =>
      product.completeTheLookIds
        .map((id) => getProductById(id))
        .filter((p): p is Product => Boolean(p)),
    [product.completeTheLookIds]
  );

  const handleAddToBag = () => {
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
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    void saveWaitlistToFirestore(product.id, product.name, waitlistEmail.trim());
    setWaitlistJoined(true);
    setWaitlistEmail("");
  };

  const handleMobileScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setMobileSlide(index);
  };

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setMobileSlide(index);
  };

  return (
    <div className="pt-16 pb-24 lg:pb-16 bg-white">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-4 border-b border-[#E5E5E0]"
      >
        <ol className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#6B6B66]">
          <li>
            <Link href="/" className="hover:text-[#111110]">
              Home
            </Link>
          </li>
          <li>
            <ChevronRight className="h-3 w-3" strokeWidth={1.5} />
          </li>
          <li>
            <Link href="/shop" className="hover:text-[#111110]">
              Shop
            </Link>
          </li>
          <li>
            <ChevronRight className="h-3 w-3" strokeWidth={1.5} />
          </li>
          <li className="text-[#111110]">{product.name}</li>
        </ol>
      </nav>

      {/* Main Split Layout */}
      <section className="mx-auto max-w-[1440px] lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-12">
          {/* Left: Mobile Swipeable Carousel + Desktop Vertical Scrolling Gallery */}
          <div className="lg:col-span-7">
            {/* Mobile Full-Width Swipeable Carousel */}
            <div className="relative lg:hidden">
              <div
                ref={carouselRef}
                onScroll={handleMobileScroll}
                className="flex snap-x snap-mandatory overflow-x-auto no-scrollbar"
              >
                {gallery.map((src, idx) => (
                  <button
                    key={`${activeColor.name}-m-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Zoom ${product.name} view ${idx + 1}`}
                    className="relative aspect-[3/4] w-full shrink-0 snap-center bg-[#F1F0EC] cursor-zoom-in"
                  >
                    <Image
                      src={src}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Mobile Pagination Indicator */}
              {gallery.length > 1 && (
                <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2 pointer-events-none">
                  <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-xs px-3 py-1.5 pointer-events-auto">
                    {gallery.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scrollToSlide(idx)}
                        aria-label={`View image ${idx + 1}`}
                        className={cn(
                          "h-1.5 transition-all cursor-pointer",
                          idx === mobileSlide
                            ? "w-5 bg-[#111110]"
                            : "w-1.5 bg-[#111110]/30"
                        )}
                      />
                    ))}
                    <span className="ml-2 text-[10px] tabular-nums text-[#111110]">
                      {mobileSlide + 1} / {gallery.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Vertical Scrolling High-Res Gallery (Click to Zoom) */}
            <div className="hidden lg:flex flex-col gap-4 py-8">
              {gallery.map((src, idx) => (
                <button
                  key={`${activeColor.name}-d-${idx}`}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Open full-screen view of ${product.name} plate ${idx + 1}`}
                  className="group relative aspect-[3/4] w-full overflow-hidden bg-[#F1F0EC] cursor-zoom-in text-left"
                >
                  <Image
                    src={src}
                    alt={`${product.name} in ${activeColor.name} — plate ${idx + 1}`}
                    fill
                    priority={idx === 0}
                    sizes="58vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center bg-white/90 text-[#111110] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <ZoomIn className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Sticky Buy Box */}
          <div className="lg:col-span-5 px-4 sm:px-8 lg:px-0 py-8">
            <div className="lg:sticky lg:top-24 space-y-7">
              {/* Title, SKU, Price */}
              <div className="border-b border-[#E5E5E0] pb-6">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#6B6B66]">
                  <span>{product.sku}</span>
                  {product.status && (
                    <span className="text-[#111110] font-medium">
                      {product.status}
                    </span>
                  )}
                </div>

                <h1 className="mt-2 font-[var(--font-editorial)] text-3xl sm:text-4xl font-normal text-[#111110] leading-tight">
                  {product.name}
                </h1>
                <p className="mt-1 text-sm text-[#6B6B66]">{product.subtitle}</p>

                <p className="mt-4 text-lg tabular-nums font-medium text-[#111110]">
                  {formatPrice(product.price, currency)}
                </p>
              </div>

              {/* Color Swatches */}
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6B66] mb-3">
                  Color:{" "}
                  <span className="text-[#111110] font-medium">
                    {activeColor.name}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  {product.colors.map((color, idx) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => {
                        setActiveColorIdx(idx);
                        setMobileSlide(0);
                      }}
                      aria-label={`Select color ${color.name}`}
                      className={cn(
                        "flex h-11 w-11 items-center justify-center border transition-colors cursor-pointer",
                        idx === activeColorIdx
                          ? "border-[#111110]"
                          : "border-[#E5E5E0] hover:border-[#6B6B66]"
                      )}
                    >
                      <span
                        className="h-6 w-6 border border-black/10"
                        style={{ backgroundColor: color.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector + Size Guide & Recommender Trigger */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6B66]">
                    Size:{" "}
                    <span className="text-[#111110] font-medium tabular-nums">
                      {selectedSize ?? "Sold Out"}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#111110] underline underline-offset-4 hover:opacity-65 cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Size & Fit Guide</span>
                  </button>
                </div>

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
                          "border-[#E5E5E0] text-[#6B6B66]/45 line-through cursor-not-allowed",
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

              {/* Action Buttons OR Back-in-Stock Waitlist */}
              {isSoldOut ? (
                <div className="border border-[#E5E5E0] bg-[#F7F6F3] p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-medium text-[#111110]">
                    <Bell className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Restock Notification</span>
                  </div>
                  {waitlistJoined ? (
                    <p className="flex items-center gap-1.5 text-xs text-[#111110]">
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>
                        You&apos;re on the private waitlist for Edition 02.
                      </span>
                    </p>
                  ) : (
                    <form onSubmit={handleWaitlistSubmit} className="space-y-2.5">
                      <p className="text-xs text-[#6B6B66]">
                        Enter your email or PH mobile number for first access
                        when this silhouette returns.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={waitlistEmail}
                          onChange={(e) => setWaitlistEmail(e.target.value)}
                          placeholder="Email or +63 mobile"
                          className="h-11 flex-1 border border-[#E5E5E0] bg-white px-3 text-xs text-[#111110] focus:border-[#111110] focus:outline-none"
                        />
                        <Button type="submit" variant="primary" size="sm">
                          Notify Me
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    className="flex-1"
                    onClick={handleAddToBag}
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={1.5} />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      `Add to Bag — ${formatPrice(product.price, currency)}`
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={
                      wishlisted ? "Remove from wishlist" : "Add to wishlist"
                    }
                    className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#E5E5E0] text-[#111110] hover:border-[#111110] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        wishlisted ? "fill-[#111110]" : ""
                      )}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              )}

              {/* Editorial Description */}
              <p className="text-sm leading-relaxed text-[#6B6B66]">
                {product.description}
              </p>

              {/* Expandable Accordions */}
              <Accordion
                type="single"
                collapsible
                defaultValue="fabric"
                className="border-t border-[#E5E5E0]"
              >
                <AccordionItem value="fabric">
                  <AccordionTrigger>Fabric & Care</AccordionTrigger>
                  <AccordionContent>
                    <p className="mb-2 text-[#111110] font-medium">
                      {product.composition}
                    </p>
                    <ul className="list-disc pl-4 space-y-1">
                      {product.careInstructions.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="fit">
                  <AccordionTrigger>Fit Notes</AccordionTrigger>
                  <AccordionContent>
                    <p>{product.fitNotes}</p>
                    <p className="mt-2 text-[#111110]">{product.modelInfo}</p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="shipping">
                  <AccordionTrigger>Shipping & Returns</AccordionTrigger>
                  <AccordionContent>{product.shippingInfo}</AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Customer Reviews & Fit Consensus */}
      <ProductReviews product={product} />

      {/* Complete the Look Cross-Sell Section */}
      {completeTheLook.length > 0 && (
        <section className="border-t border-[#E5E5E0] bg-[#F7F6F3] py-16 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
                  STYLED TOGETHER
                </p>
                <h2 className="mt-2 text-display-section text-[#111110]">
                  Complete the Look
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden sm:inline-flex min-h-[44px] items-center text-[11px] uppercase tracking-[0.18em] text-[#111110] hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {completeTheLook.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Add-to-Bag Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#E5E5E0] bg-white/95 backdrop-blur-md px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#111110]">
              {product.name}
            </p>
            <p className="text-xs tabular-nums text-[#6B6B66]">
              {formatPrice(product.price, currency)} · {activeColor.name}
              {selectedSize ? ` · ${selectedSize}` : ""}
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            disabled={isSoldOut}
            onClick={handleAddToBag}
            className="shrink-0 px-6"
          >
            {isSoldOut ? "Sold Out" : addedFeedback ? "Added" : "Add to Bag"}
          </Button>
        </div>
      </div>

      {/* Size & Fit Guide + Smart Recommender Drawer */}
      <SizeGuideDrawer
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        modelInfo={product.modelInfo}
        fitNotes={product.fitNotes}
        availableSizes={product.sizes}
        onSelectSize={(size) => setSelectedSize(size)}
      />

      {/* Full-Screen Gallery Zoom Lightbox */}
      <ImageLightbox
        images={gallery}
        activeIndex={lightboxIdx}
        altPrefix={`${product.name} in ${activeColor.name}`}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(idx) => setLightboxIdx(idx)}
      />
    </div>
  );
}
