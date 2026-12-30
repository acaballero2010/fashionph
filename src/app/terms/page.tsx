import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Sale — ATELIER NŌR",
  description:
    "Terms and conditions governing purchases, Philippine pricing, delivery, and payments on ATELIER NŌR.",
};

export default function TermsPage() {
  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-14 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            LEGAL
          </p>
          <h1 className="mt-3 text-display-section text-[#111110]">
            Terms of Sale
          </h1>
          <p className="mt-3 text-xs text-[#6B6B66]">
            Effective October 2026 · ATELIER NŌR Philippines
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-[900px] px-4 sm:px-8 py-14 space-y-8 text-sm leading-relaxed text-[#6B6B66]">
        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            1. Pricing & Value-Added Tax (VAT)
          </h2>
          <p>
            All prices displayed in Philippine Pesos (₱ / PHP) are inclusive of
            12% Philippine VAT. Optional USD, EUR, and GBP display conversions
            are provided for reference; settlement occurs in PHP.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            2. Payments & Cash on Delivery (COD)
          </h2>
          <p>
            We accept GCash, Maya, QRPh, Visa/Mastercard/JCB cards, Atome /
            BillEase 0% 3-month installments, and Cash on Delivery (COD) for
            qualifying orders up to ₱15,000. Orders placed with COD may require
            SMS confirmation prior to dispatch.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            3. Shipping & Delivery Timelines
          </h2>
          <p>
            Metro Manila Express orders are delivered same-day or next business
            day (₱180). Nationwide provincial orders ship via LBC or J&amp;T
            Express within 2–4 business days (₱250). Orders over ₱6,500 qualify
            for complimentary nationwide express shipping.
          </p>
        </section>
      </article>
    </div>
  );
}
