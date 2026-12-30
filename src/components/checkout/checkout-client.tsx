"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Smartphone,
  CreditCard,
  Banknote,
  CalendarClock,
  Tag,
  X,
  Check,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import {
  DELIVERY_OPTIONS,
  PH_REGIONS,
  DeliveryMethodId,
  PaymentMethodId,
  VoucherDefinition,
  evaluateVoucher,
  generateOrderId,
  getPaymentLabel,
} from "@/lib/checkout";

const COD_LIMIT_PHP = 15000;

export function CheckoutClient() {
  const router = useRouter();
  const {
    cart,
    currency,
    cartSubtotal,
    freeShippingThreshold,
    addOrder,
    clearCart,
  } = useStore();

  // Form state
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [barangay, setBarangay] = React.useState("");
  const [city, setCity] = React.useState("Makati City");
  const [region, setRegion] = React.useState<string>(PH_REGIONS[0]);
  const [postalCode, setPostalCode] = React.useState("1200");
  const [notes, setNotes] = React.useState("");

  const [deliveryId, setDeliveryId] =
    React.useState<DeliveryMethodId>("metro-sameday");
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethodId>("gcash-maya");

  // Card UI state (visual only for Phase 1)
  const [cardNumber, setCardNumber] = React.useState("");
  const [cardExpiry, setCardExpiry] = React.useState("");
  const [cardCvc, setCardCvc] = React.useState("");

  // Voucher state
  const [voucherInput, setVoucherInput] = React.useState("");
  const [appliedVoucher, setAppliedVoucher] =
    React.useState<VoucherDefinition | null>(null);
  const [voucherDiscount, setVoucherDiscount] = React.useState(0);
  const [voucherError, setVoucherError] = React.useState<string | null>(null);

  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryId) ?? DELIVERY_OPTIONS[0];

  const isFreeShipping =
    selectedDelivery.baseFeePhp === 0 ||
    cartSubtotal >= freeShippingThreshold ||
    appliedVoucher?.type === "free-shipping";

  const shippingFeePhp = isFreeShipping ? 0 : selectedDelivery.baseFeePhp;
  const grandTotalPhp = Math.max(
    0,
    cartSubtotal - voucherDiscount + shippingFeePhp
  );
  const codDisabled = grandTotalPhp > COD_LIMIT_PHP;

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluateVoucher(voucherInput, cartSubtotal);
    if (!res.valid) {
      setVoucherError(res.error);
      return;
    }
    setVoucherError(null);
    setAppliedVoucher(res.voucher);
    setVoucherDiscount(res.discountPhp);
    setVoucherInput("");
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherDiscount(0);
    setVoucherError(null);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (cart.length === 0) {
      setFormError("Your shopping bag is empty.");
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setFormError("Please complete your contact name, email, and mobile number.");
      return;
    }

    if (
      deliveryId !== "studio-pickup" &&
      (!street.trim() || !barangay.trim() || !city.trim())
    ) {
      setFormError(
        "Please complete your street address, barangay, and city for courier delivery."
      );
      return;
    }

    setSubmitting(true);

    try {
      const orderId = generateOrderId();

      // 1. Server-side price verification & PayMongo Checkout Session creation
      const apiRes = await fetch("/api/checkout/paymongo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          items: cart.map((i) => ({
            productId: i.productId,
            colorName: i.colorName,
            size: i.size,
            quantity: i.quantity,
          })),
          deliveryId,
          paymentMethod,
          voucherCode: appliedVoucher?.code,
          customer: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
        }),
      });

      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(apiData?.error || "Unable to authorize checkout.");
      }

      const verified = apiData.verifiedTotals ?? {
        subtotalPhp: cartSubtotal,
        discountPhp: voucherDiscount,
        shippingPhp: shippingFeePhp,
        totalPhp: grandTotalPhp,
      };

      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        status: "Confirmed" as const,
        items: [...cart],
        address: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          street:
            deliveryId === "studio-pickup"
              ? "Atelier NŌR Studio, Rockwell Center"
              : street.trim(),
          barangay:
            deliveryId === "studio-pickup" ? "Poblacion" : barangay.trim(),
          city: deliveryId === "studio-pickup" ? "Makati City" : city.trim(),
          region:
            deliveryId === "studio-pickup" ? "Metro Manila (NCR)" : region,
          postalCode:
            deliveryId === "studio-pickup" ? "1200" : postalCode.trim(),
          notes: notes.trim() || undefined,
        },
        deliveryMethod: selectedDelivery,
        paymentMethod,
        paymentLabel: getPaymentLabel(paymentMethod),
        subtotalPhp: verified.subtotalPhp,
        discountPhp: verified.discountPhp,
        shippingPhp: verified.shippingPhp,
        totalPhp: verified.totalPhp,
        voucherCode: appliedVoucher?.code,
      };

      // 2. Persist order to Firestore + trigger transactional confirmation email
      addOrder(order);
      void fetch("/api/emails/order-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      }).catch(() => {});

      clearCart();

      // 3. If live PayMongo Checkout URL was returned, redirect to PayMongo (GCash/Maya/Card)
      if (apiData.mode === "live" && apiData.checkoutUrl) {
        window.location.assign(apiData.checkoutUrl);
        return;
      }

      router.push(`/orders/${orderId}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Checkout failed. Please try again."
      );
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && !submitting) {
    return (
      <div className="pt-28 pb-24 px-4 sm:px-8 max-w-2xl mx-auto text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
          CHECKOUT
        </p>
        <h1 className="mt-3 text-display-section text-[#111110]">
          Your bag is currently empty
        </h1>
        <p className="mt-3 text-sm text-[#6B6B66]">
          Add silhouettes from Collection 04 before proceeding to checkout.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="primary" size="lg" asChild>
            <Link href="/shop">Explore Collection</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/account">View Past Orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-white">
      {/* Top Bar */}
      <div className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12 py-5">
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#6B6B66] hover:text-[#111110]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Continue Shopping</span>
          </Link>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#111110]">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Secure Checkout</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-10 lg:py-16"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Customer, Delivery, Address, Payment */}
          <div className="lg:col-span-7 space-y-12">
            {/* 1. Contact Information */}
            <section>
              <div className="flex items-baseline justify-between border-b border-[#E5E5E0] pb-3 mb-6">
                <h1 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110]">
                  01 / Contact Information
                </h1>
                <span className="text-[11px] text-[#6B6B66]">
                  SMS & Viber courier updates
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Camille Santos"
                    className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="camille@domain.ph"
                    className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                  >
                    PH Mobile Number *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+63 917 123 4567"
                    className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm tabular-nums text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Delivery Method */}
            <section>
              <div className="flex items-baseline justify-between border-b border-[#E5E5E0] pb-3 mb-6">
                <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110]">
                  02 / Delivery Method
                </h2>
                <span className="text-[11px] text-[#6B6B66]">
                  Free nationwide over {formatPrice(freeShippingThreshold, currency)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {DELIVERY_OPTIONS.map((opt) => {
                  const selected = deliveryId === opt.id;
                  const freeForOpt =
                    opt.baseFeePhp === 0 ||
                    cartSubtotal >= freeShippingThreshold ||
                    appliedVoucher?.type === "free-shipping";

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryId(opt.id)}
                      className={cn(
                        "flex items-center justify-between gap-4 border p-4 text-left transition-colors cursor-pointer",
                        selected
                          ? "border-[#111110] bg-[#F7F6F3]"
                          : "border-[#E5E5E0] hover:border-[#6B6B66]"
                      )}
                    >
                      <div>
                        <p className="text-sm font-medium text-[#111110]">
                          {opt.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B6B66]">
                          {opt.courier} · {opt.eta}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs tabular-nums font-medium text-[#111110]">
                        {freeForOpt
                          ? "Complimentary"
                          : formatPrice(opt.baseFeePhp, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Philippine Shipping Address */}
            {deliveryId !== "studio-pickup" && (
              <section>
                <div className="border-b border-[#E5E5E0] pb-3 mb-6">
                  <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110]">
                    03 / Shipping Address (Philippines)
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-street"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                    >
                      Unit / Floor / Building / Street *
                    </label>
                    <input
                      id="checkout-street"
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Unit 18B, One Rockwell East Tower, Hidalgo Dr"
                      className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-barangay"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                    >
                      Barangay *
                    </label>
                    <input
                      id="checkout-barangay"
                      type="text"
                      required
                      value={barangay}
                      onChange={(e) => setBarangay(e.target.value)}
                      placeholder="Brgy. Poblacion"
                      className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                    >
                      City / Municipality *
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Makati City"
                      className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-region"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                    >
                      Region / Province *
                    </label>
                    <select
                      id="checkout-region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="h-11 w-full border border-[#E5E5E0] bg-white px-3 text-sm text-[#111110] focus:border-[#111110] focus:outline-none cursor-pointer"
                    >
                      {PH_REGIONS.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-postal"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                    >
                      Postal Code *
                    </label>
                    <input
                      id="checkout-postal"
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="1200"
                      className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm tabular-nums text-[#111110] focus:border-[#111110] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-notes"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-1.5"
                    >
                      Landmark / Courier Instructions (Optional)
                    </label>
                    <input
                      id="checkout-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Leave with lobby concierge if unavailable"
                      className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] placeholder:text-[#6B6B66]/60 focus:border-[#111110] focus:outline-none"
                    />
                  </div>
                </div>
              </section>
            )}

            {/* 4. Payment Method */}
            <section>
              <div className="flex items-baseline justify-between border-b border-[#E5E5E0] pb-3 mb-6">
                <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110]">
                  {deliveryId === "studio-pickup" ? "03" : "04"} / Payment Method
                </h2>
                <span className="text-[11px] text-[#6B6B66]">
                  Encrypted PH Gateway
                </span>
              </div>

              <div className="space-y-3">
                {/* GCash / Maya / QRPh */}
                <div
                  className={cn(
                    "border transition-colors",
                    paymentMethod === "gcash-maya"
                      ? "border-[#111110] bg-[#F7F6F3]"
                      : "border-[#E5E5E0]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("gcash-maya")}
                    className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-4 w-4 text-[#111110]" strokeWidth={1.5} />
                      <div>
                        <p className="text-sm font-medium text-[#111110]">
                          GCash / Maya / QRPh
                        </p>
                        <p className="text-xs text-[#6B6B66]">
                          Instant e-wallet or InstaPay QR confirmation
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.16em] border border-[#E5E5E0] bg-white px-2 py-0.5 text-[#111110]">
                      Popular
                    </span>
                  </button>
                  {paymentMethod === "gcash-maya" && (
                    <div className="border-t border-[#E5E5E0] px-4 py-3 text-xs leading-relaxed text-[#6B6B66]">
                      You will receive an instant QRPh / GCash authorization prompt
                      upon placing your order. Zero convenience fees.
                    </div>
                  )}
                </div>

                {/* Credit / Debit Card */}
                <div
                  className={cn(
                    "border transition-colors",
                    paymentMethod === "card"
                      ? "border-[#111110] bg-[#F7F6F3]"
                      : "border-[#E5E5E0]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-4 w-4 text-[#111110]" strokeWidth={1.5} />
                      <div>
                        <p className="text-sm font-medium text-[#111110]">
                          Credit / Debit Card
                        </p>
                        <p className="text-xs text-[#6B6B66]">
                          Visa, Mastercard, JCB, BPI & BDO cards
                        </p>
                      </div>
                    </div>
                  </button>
                  {paymentMethod === "card" && (
                    <div className="border-t border-[#E5E5E0] p-4 grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="Card Number (4242 •••• •••• 4242)"
                        className="col-span-2 h-11 border border-[#E5E5E0] bg-white px-3 text-xs tabular-nums focus:border-[#111110] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM / YY"
                        className="h-11 border border-[#E5E5E0] bg-white px-3 text-xs tabular-nums focus:border-[#111110] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="CVC"
                        className="h-11 border border-[#E5E5E0] bg-white px-3 text-xs tabular-nums focus:border-[#111110] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* BNPL: Atome / BillEase */}
                <div
                  className={cn(
                    "border transition-colors",
                    paymentMethod === "bnpl"
                      ? "border-[#111110] bg-[#F7F6F3]"
                      : "border-[#E5E5E0]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("bnpl")}
                    className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarClock className="h-4 w-4 text-[#111110]" strokeWidth={1.5} />
                      <div>
                        <p className="text-sm font-medium text-[#111110]">
                          Atome / BillEase — 0% Interest
                        </p>
                        <p className="text-xs text-[#6B6B66] tabular-nums">
                          3 monthly payments of{" "}
                          {formatPrice(Math.round(grandTotalPhp / 3), currency)}
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Cash on Delivery */}
                <div
                  className={cn(
                    "border transition-colors",
                    codDisabled
                      ? "border-[#E5E5E0] opacity-50"
                      : paymentMethod === "cod"
                      ? "border-[#111110] bg-[#F7F6F3]"
                      : "border-[#E5E5E0]"
                  )}
                >
                  <button
                    type="button"
                    disabled={codDisabled}
                    onClick={() => setPaymentMethod("cod")}
                    className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left cursor-pointer disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3">
                      <Banknote className="h-4 w-4 text-[#111110]" strokeWidth={1.5} />
                      <div>
                        <p className="text-sm font-medium text-[#111110]">
                          Cash on Delivery (COD)
                        </p>
                        <p className="text-xs text-[#6B6B66]">
                          {codDisabled
                            ? `Available for orders up to ${formatPrice(COD_LIMIT_PHP, currency)}`
                            : "Pay in cash upon doorstep courier arrival"}
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Order Summary + Voucher Engine */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 border border-[#E5E5E0] bg-[#F7F6F3] p-6 sm:p-8 space-y-6">
              <div className="flex items-baseline justify-between border-b border-[#E5E5E0] pb-4">
                <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110]">
                  Order Summary
                </h2>
                <span className="text-xs tabular-nums text-[#6B6B66]">
                  {cart.reduce((s, i) => s + i.quantity, 0)} Item(s)
                </span>
              </div>

              {/* Cart Items */}
              <ul className="divide-y divide-[#E5E5E0] max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <li key={item.key} className="flex gap-3.5 py-3.5 first:pt-0">
                    <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden bg-[#ECEBE6]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#111110] truncate">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6B6B66]">
                        {item.colorName} / Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-[#111110]">
                      {formatPrice(item.price * item.quantity, currency)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Voucher / Promo Code Input */}
              <div className="border-t border-[#E5E5E0] pt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66]">
                    Voucher Code
                  </span>
                  <span className="text-[10px] text-[#6B6B66]">
                    Try: NOR10 · WELCOME500
                  </span>
                </div>

                {appliedVoucher ? (
                  <div className="flex items-center justify-between border border-[#111110] bg-white px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 text-[#111110]">
                      <Tag className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span className="font-medium">{appliedVoucher.code}</span>
                      <span className="text-[#6B6B66]">
                        — {appliedVoucher.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveVoucher}
                      aria-label="Remove voucher"
                      className="flex h-7 w-7 items-center justify-center text-[#6B6B66] hover:text-[#111110] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(e) => {
                        setVoucherInput(e.target.value);
                        if (voucherError) setVoucherError(null);
                      }}
                      placeholder="Enter promo code"
                      className="h-11 flex-1 border border-[#E5E5E0] bg-white px-3 text-xs uppercase tracking-wider text-[#111110] placeholder:normal-case placeholder:tracking-normal focus:border-[#111110] focus:outline-none"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleApplyVoucher}
                    >
                      Apply
                    </Button>
                  </div>
                )}

                {voucherError && (
                  <p className="mt-1.5 text-xs text-[#9B2C2C]">{voucherError}</p>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="border-t border-[#E5E5E0] pt-5 space-y-2.5 text-xs">
                <div className="flex justify-between text-[#6B6B66]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#111110]">
                    {formatPrice(cartSubtotal, currency)}
                  </span>
                </div>

                {voucherDiscount > 0 && (
                  <div className="flex justify-between text-[#111110]">
                    <span>Voucher ({appliedVoucher?.code})</span>
                    <span className="tabular-nums">
                      −{formatPrice(voucherDiscount, currency)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#6B6B66]">
                  <span>Shipping ({selectedDelivery.name})</span>
                  <span className="tabular-nums text-[#111110]">
                    {shippingFeePhp === 0
                      ? "Complimentary"
                      : formatPrice(shippingFeePhp, currency)}
                  </span>
                </div>

                <div className="flex justify-between items-baseline border-t border-[#E5E5E0] pt-4 text-sm font-medium text-[#111110]">
                  <span className="uppercase tracking-[0.16em] text-xs">
                    Total (VAT Incl.)
                  </span>
                  <span className="text-lg tabular-nums">
                    {formatPrice(grandTotalPhp, currency)}
                  </span>
                </div>
              </div>

              {formError && (
                <p className="border border-[#9B2C2C]/30 bg-[#9B2C2C]/5 px-3 py-2.5 text-xs text-[#9B2C2C]">
                  {formError}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  "Authorizing Order..."
                ) : (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                    <span>
                      Place Order — {formatPrice(grandTotalPhp, currency)}
                    </span>
                  </>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#6B6B66]">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>30-day complimentary size exchange & return pickup</span>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
