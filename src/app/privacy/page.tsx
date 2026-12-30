import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — ATELIER NŌR",
  description:
    "How ATELIER NŌR collects, stores, and protects personal data in compliance with the Philippine Data Privacy Act of 2012 (RA 10173).",
};

export default function PrivacyPage() {
  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-14 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            LEGAL & DATA PRIVACY
          </p>
          <h1 className="mt-3 text-display-section text-[#111110]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs text-[#6B6B66]">
            Effective October 2026 · Compliant with Republic Act No. 10173
            (Data Privacy Act of 2012, Philippines)
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-[900px] px-4 sm:px-8 py-14 space-y-8 text-sm leading-relaxed text-[#6B6B66]">
        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            1. Information We Collect
          </h2>
          <p>
            When you place an order, create an account, or join our newsletter
            or restock waitlist, ATELIER NŌR collects your name, email address,
            Philippine mobile number, and delivery address solely to fulfill
            orders, coordinate courier dispatch, and provide client support.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            2. Cloud Storage & Payment Security
          </h2>
          <p>
            Account authentication and order archives are secured using Google
            Firebase (Cloud Firestore in Asia-Southeast1) with encrypted
            transport and strict access controls. Payment details for GCash,
            Maya, QRPh, and card transactions are processed via PCI-DSS
            compliant payment gateways; ATELIER NŌR never stores raw card
            numbers or CVV codes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110]">
            3. Your Rights Under RA 10173
          </h2>
          <p>
            You have the right to access, correct, export, or request deletion
            of your personal data at any time. To exercise your rights under the
            Philippine Data Privacy Act, email our Data Protection Officer at{" "}
            <strong className="text-[#111110]">privacy@ateliernor.ph</strong>.
          </p>
        </section>
      </article>
    </div>
  );
}
