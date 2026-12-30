import { Suspense } from "react";
import { OrderReceiptClient } from "@/components/checkout/order-receipt-client";

export default function OrderReceiptPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-28 pb-24 px-8 max-w-[1100px] mx-auto">
          <div className="h-10 w-72 skeleton-shimmer" />
          <div className="mt-8 h-64 w-full skeleton-shimmer" />
        </div>
      }
    >
      <OrderReceiptClient />
    </Suspense>
  );
}
