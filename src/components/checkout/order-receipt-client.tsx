"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Check, Printer, ArrowRight, Package, Truck, Home } from "lucide-react";
import { useStore } from "@/context/store-context";
import { fetchOrderFromFirestore } from "@/lib/firestore-service";
import type { OrderRecord } from "@/lib/checkout";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";

const STEPS = [
  { key: "Confirmed", label: "Order Confirmed", icon: Check },
  { key: "Packing", label: "Atelier Packing", icon: Package },
  { key: "In Transit", label: "Courier In Transit", icon: Truck },
  { key: "Delivered", label: "Delivered", icon: Home },
] as const;

export function OrderReceiptClient() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId;
  const { getOrderById, currency } = useStore();

  const localOrder = orderId ? getOrderById(orderId) : undefined;
  const [remoteOrder, setRemoteOrder] = React.useState<OrderRecord | null>(null);
  const [fetchingRemote, setFetchingRemote] = React.useState(false);

  React.useEffect(() => {
    if (!orderId || localOrder) return;
    let active = true;
    const id = window.setTimeout(() => setFetchingRemote(true), 0);
    fetchOrderFromFirestore(orderId)
      .then((res) => {
        if (active) setRemoteOrder(res);
      })
      .finally(() => {
        if (active) setFetchingRemote(false);
      });
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [orderId, localOrder]);

  const order = localOrder ?? remoteOrder ?? undefined;

  if (fetchingRemote && !order) {
    return (
      <div className="pt-28 pb-24 px-8 max-w-[1100px] mx-auto">
        <div className="h-10 w-64 skeleton-shimmer" />
        <div className="mt-6 h-48 w-full skeleton-shimmer" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="pt-28 pb-24 px-4 sm:px-8 max-w-xl mx-auto text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
          ORDER ARCHIVE
        </p>
        <h1 className="mt-3 text-display-section text-[#111110]">
          Order not found
        </h1>
        <p className="mt-3 text-sm text-[#6B6B66]">
          We couldn&apos;t locate reference <strong className="text-[#111110]">{orderId}</strong>{" "}
          in this browser session.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="primary" asChild>
            <Link href="/account">View Your Orders</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const activeStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.status)
  );

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-8 py-12 sm:py-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 border border-[#111110] bg-white px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#111110]">
                <Check className="h-3 w-3" strokeWidth={1.75} />
                <span>Order Confirmed</span>
              </div>
              <h1 className="mt-4 text-display-section text-[#111110]">
                Thank you, {order.address.fullName.split(" ")[0]}
              </h1>
              <p className="mt-2 text-xs text-[#6B6B66] tabular-nums">
                Reference <strong className="text-[#111110]">{order.id}</strong>{" "}
                · Placed {formattedDate}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="print:hidden"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Print Receipt</span>
            </Button>
          </div>

          {/* 4-Step Fulfillment Tracker */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#E5E5E0] pt-8">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = idx <= activeStepIdx;
              return (
                <div key={step.key} className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center border",
                      completed
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E5E5E0] bg-white text-[#6B6B66]"
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p
                      className={cn(
                        "text-xs font-medium",
                        completed ? "text-[#111110]" : "text-[#6B6B66]"
                      )}
                    >
                      {step.label}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B6B66]">
                      {idx === 0
                        ? "Completed"
                        : idx === 1
                        ? "In Queue"
                        : "Pending"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-4 sm:px-8 py-12 space-y-10">
        {/* Address & Payment Details */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 border-b border-[#E5E5E0] pb-10 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6B66] mb-2">
              Delivery Destination
            </p>
            <p className="font-medium text-[#111110]">{order.address.fullName}</p>
            <p className="text-[#6B6B66] mt-1 leading-relaxed">
              {order.address.street}
              <br />
              {order.address.barangay}, {order.address.city}
              <br />
              {order.address.region} {order.address.postalCode}
            </p>
            <p className="mt-1.5 text-xs tabular-nums text-[#6B6B66]">
              {order.address.phone} · {order.address.email}
            </p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6B66] mb-2">
              Courier & ETA
            </p>
            <p className="font-medium text-[#111110]">
              {order.deliveryMethod.name}
            </p>
            <p className="text-[#6B6B66] mt-1">{order.deliveryMethod.courier}</p>
            <p className="text-xs text-[#6B6B66] mt-0.5">
              Estimated: {order.deliveryMethod.eta}
            </p>
            {order.trackingNumber && (
              <p className="mt-2 inline-block border border-[#111110] bg-[#F7F6F3] px-2.5 py-1 text-[11px] tabular-nums text-[#111110]">
                Waybill: {order.trackingNumber}
              </p>
            )}
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6B66] mb-2">
              Payment Method
            </p>
            <p className="font-medium text-[#111110]">{order.paymentLabel}</p>
            <p className="text-xs text-[#6B6B66] mt-1">
              {order.paymentMethod === "cod"
                ? "Payable upon doorstep arrival"
                : "Payment authorized & verified"}
            </p>
          </div>
        </div>

        {/* Itemized Garments */}
        <div>
          <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110] mb-5">
            Garments Reserved
          </h2>
          <ul className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0]">
            {order.items.map((item) => (
              <li key={item.key} className="flex items-center gap-4 py-4">
                <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-[#F1F0EC]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm font-medium text-[#111110] hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#6B6B66]">
                    {item.colorName} / Size {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm tabular-nums text-[#111110]">
                  {formatPrice(item.price * item.quantity, currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="ml-auto max-w-sm space-y-2.5 text-xs">
          <div className="flex justify-between text-[#6B6B66]">
            <span>Subtotal</span>
            <span className="tabular-nums text-[#111110]">
              {formatPrice(order.subtotalPhp, currency)}
            </span>
          </div>
          {order.discountPhp > 0 && (
            <div className="flex justify-between text-[#111110]">
              <span>Voucher ({order.voucherCode})</span>
              <span className="tabular-nums">
                −{formatPrice(order.discountPhp, currency)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#6B6B66]">
            <span>Shipping</span>
            <span className="tabular-nums text-[#111110]">
              {order.shippingPhp === 0
                ? "Complimentary"
                : formatPrice(order.shippingPhp, currency)}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#E5E5E0] pt-3 text-sm font-medium text-[#111110]">
            <span className="uppercase tracking-[0.16em] text-xs">
              Total Paid
            </span>
            <span className="tabular-nums">
              {formatPrice(order.totalPhp, currency)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E0] pt-8 print:hidden">
          <Button variant="outline" asChild>
            <Link href="/account">View All Orders</Link>
          </Button>
          <Button variant="primary" asChild>
            <Link href="/shop">
              <span>Continue Exploring</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
