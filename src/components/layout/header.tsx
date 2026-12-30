"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Heart, ShoppingBag, User, Menu, X } from "lucide-react";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/shop?collection=New+Arrivals", label: "Collections" },
  { href: "/journal", label: "Journal" },
];

export function EditorialHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const {
    cartCount,
    wishlist,
    setBagOpen,
    setSearchOpen,
    setWishlistOpen,
  } = useStore();

  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const displayCartCount = mounted ? cartCount : 0;
  const hasWishlistItems = mounted && wishlist.length > 0;

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent over dark-scrim hero on homepage until scrolled; frosted gallery glass otherwise
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-colors duration-300",
          isTransparent
            ? "bg-transparent text-white border-b border-white/15"
            : "bg-white/88 backdrop-blur-md text-[#111110] border-b border-[#E5E5E0]"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Left: Mobile Menu + Desktop Navigation */}
          <div className="flex items-center gap-1 lg:gap-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center lg:hidden cursor-pointer -ml-2"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>

            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === "/shop"
                    ? pathname === "/shop"
                    : pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "relative py-2 text-[11px] uppercase tracking-[0.18em] font-medium transition-opacity hover:opacity-65",
                      isActive && "opacity-100"
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        className={cn(
                          "absolute bottom-0 left-0 right-0 h-[1px]",
                          isTransparent ? "bg-white" : "bg-[#111110]"
                        )}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: Editorial Wordmark */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 font-[var(--font-editorial)] text-2xl sm:text-[26px] tracking-[0.26em] font-normal uppercase transition-opacity hover:opacity-75"
            aria-label="ATELIER NŌR Home"
          >
            NŌR
          </Link>

          {/* Right: Utility Icons (44x44px tap targets) */}
          <div className="flex items-center gap-0.5 sm:gap-1 -mr-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className="flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-60 cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <Link
              href="/account"
              aria-label="Orders & Account"
              className="hidden sm:flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-60"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Saved pieces (${mounted ? wishlist.length : 0})`}
              className="relative flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-60 cursor-pointer"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {hasWishlistItems && (
                <span
                  className={cn(
                    "absolute top-2 right-2 h-1.5 w-1.5 rounded-full",
                    isTransparent ? "bg-white" : "bg-[#111110]"
                  )}
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Shopping bag (${displayCartCount} items)`}
              className="relative flex h-11 min-w-[44px] items-center justify-center gap-1.5 px-2 transition-opacity hover:opacity-60 cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="tabular-nums text-[11px] font-medium tracking-wider">
                {displayCartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Editorial Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 z-30 flex flex-col justify-between bg-white px-6 py-8 text-[#111110] lg:hidden overflow-y-auto"
          >
            <nav className="flex flex-col divide-y divide-[#E5E5E0]">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-5 font-[var(--font-editorial)] text-3xl font-light tracking-tight"
                >
                  <span>{item.label}</span>
                  <span className="text-xs uppercase tracking-[0.16em] font-sans text-[#6B6B66]">
                    Explore
                  </span>
                </Link>
              ))}
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-5 font-[var(--font-editorial)] text-3xl font-light tracking-tight"
              >
                <span>Orders & Account</span>
                <span className="text-xs uppercase tracking-[0.16em] font-sans text-[#6B6B66]">
                  Archive
                </span>
              </Link>
            </nav>

            <div className="mt-10 border-t border-[#E5E5E0] pt-6 text-xs text-[#6B6B66] space-y-2">
              <p className="uppercase tracking-[0.16em] text-[#111110] font-medium">
                Autumn / Winter 26 — Still Form
              </p>
              <p>Complimentary express shipping nationwide on orders over ₱6,500.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
