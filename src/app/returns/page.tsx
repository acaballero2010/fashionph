import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Returns & Size Exchanges — ATELIER NŌR",
  description:
    "Complimentary 30-day size exchanges and returns across the Philippines.",
};

export default function ReturnsPage() {
  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-14 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            CUSTOMER CARE
          </p>
          <h1 className="mt-3 text-display-section text-[#111110]">
            Returns &amp; Size Exchanges
          </h1>
          <p className="mt-3 text-xs text-[#6B6B66]">
            30-day complimentary exchange &amp; courier pickup across the
            Philippines
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-[900px] px-4 sm:px-8 py-14 space-y-8 text-sm leading-relaxed text-[#6B6B66]">
        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            1. Eligibility Window
          </h2>
          <p>
            Garments may be exchanged for another size or returned within 30
            calendar days of delivery, provided they remain unworn, unwashed,
            with all original Atelier NŌR tags and cotton archival garment
            covers intact.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            2. How to Request an Exchange
          </h2>
          <p>
            Visit your{" "}
            <Link href="/account" className="text-[#111110] underline">
              Orders &amp; Account
            </Link>{" "}
            page and select <strong>Size Exchange</strong> on your order. For
            Metro Manila clients, our courier will deliver your replacement size
            and collect the original garment in a single doorstep visit.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            3. Refunds
          </h2>
          <p>
            Approved refunds are returned to your original payment method
            (GCash, Maya, or card) within 3–5 business days after quality
            inspection at our Makati studio, in accordance with Philippine DTI
            consumer protection guidelines.
          </p>
        </section>

        <div className="pt-4">
          <Button variant="outline" asChild>
            <Link href="/account">Manage Your Orders</Link>
          </Button>
        </div>
      </article>
    </div>
  );
}
