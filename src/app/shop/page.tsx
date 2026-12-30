import { Suspense } from "react";
import { ShopClient } from "@/components/shop/shop-client";

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-16 min-h-screen bg-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16">
            <div className="h-10 w-64 skeleton-shimmer" />
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] skeleton-shimmer" />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
