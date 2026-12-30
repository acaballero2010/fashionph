import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { EditorialHeader } from "@/components/layout/header";
import { ShoppingBagDrawer } from "@/components/layout/bag-drawer";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { WishlistDrawer } from "@/components/layout/wishlist-drawer";
import { QuickBuyDrawer } from "@/components/layout/quick-buy-drawer";
import { MinimalistFooter } from "@/components/layout/footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ATELIER NŌR — Still Form | Contemporary Wardrobe & Objects",
  description:
    "Architectural tailoring and natural-fiber essentials crafted in small runs across Biella, Porto, and Kyoto.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111110]">
        <Providers>
          <Suspense fallback={<div className="h-16 border-b border-[#E5E5E0] bg-white" />}>
            <EditorialHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <MinimalistFooter />
          <ShoppingBagDrawer />
          <SearchOverlay />
          <WishlistDrawer />
          <QuickBuyDrawer />
        </Providers>
      </body>
    </html>
  );
}
