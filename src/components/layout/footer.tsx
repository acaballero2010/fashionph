"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/context/store-context";
import { saveNewsletterToFirestore } from "@/lib/firestore-service";
import { CURRENCIES, CurrencyCode } from "@/lib/utils";

export function MinimalistFooter() {
  const { currency, setCurrency } = useStore();
  const [email, setEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    void saveNewsletterToFirestore(email.trim());
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-[#E5E5E0] bg-[#F7F6F3] text-[#111110]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Newsletter & Brand Statement */}
          <div className="lg:col-span-5 lg:pr-12">
            <Link
              href="/"
              className="font-[var(--font-editorial)] text-2xl tracking-[0.26em] uppercase"
            >
              NŌR
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#6B6B66]">
              Early access to numbered atelier drops, private archive sales, and
              material essays from our studios in Porto and Kyoto.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 max-w-sm">
              {subscribed ? (
                <div className="flex items-center gap-2 border-b border-[#111110] py-3 text-xs uppercase tracking-[0.14em] text-[#111110]">
                  <Check className="h-4 w-4" strokeWidth={1.5} />
                  <span>Subscribed for Early Drop Access</span>
                </div>
              ) : (
                <div className="flex items-center border-b border-[#111110]">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address for early drop access
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email for early access"
                    className="h-11 w-full bg-transparent text-sm text-[#111110] placeholder:text-[#6B6B66] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="flex h-11 w-11 shrink-0 items-center justify-end text-[#111110] hover:opacity-60 transition-opacity cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Sitemap Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110]">
                Customer Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6B6B66]">
                <li>
                  <Link href="/terms" className="hover:text-[#111110] transition-colors">
                    Shipping & Delivery
                  </Link>
                </li>
                <li>
                  <Link href="/returns" className="hover:text-[#111110] transition-colors">
                    Returns & Exchanges
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-[#111110] transition-colors">
                    Orders & Account
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[#111110] transition-colors">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110]">
                Atelier
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6B6B66]">
                <li>
                  <Link href="/lookbook" className="hover:text-[#111110] transition-colors">
                    AW26 Lookbook
                  </Link>
                </li>
                <li>
                  <Link href="/journal" className="hover:text-[#111110] transition-colors">
                    Material Journal
                  </Link>
                </li>
                <li>
                  <Link href="/shop?collection=New+Arrivals" className="hover:text-[#111110] transition-colors">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/shop?collection=Essentials" className="hover:text-[#111110] transition-colors">
                    Core Essentials
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110]">
                Legal & Social
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6B6B66]">
                <li>
                  <Link href="/privacy" className="hover:text-[#111110] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#111110] transition-colors">
                    Terms of Sale
                  </Link>
                </li>
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#111110] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://pinterest.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#111110] transition-colors"
                  >
                    Pinterest
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Region / Currency Switcher & Copyright */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#E5E5E0] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#6B6B66]">
            © 2026 ATELIER NŌR. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <label
              htmlFor="currency-switcher"
              className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66]"
            >
              Region / Currency
            </label>
            <select
              id="currency-switcher"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="min-h-[44px] border border-[#E5E5E0] bg-white px-3 text-xs text-[#111110] focus:border-[#111110] focus:outline-none cursor-pointer"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].region} — {CURRENCIES[code].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </footer>
  );
}
