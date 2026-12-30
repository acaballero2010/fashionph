import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, getProductById } from "@/data/catalog";
import { ProductDetailClient } from "@/components/product/product-detail-client";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    return { title: "Garment Not Found — ATELIER NŌR" };
  }

  return {
    title: `${product.name} — ATELIER NŌR`,
    description: `${product.subtitle}. ${product.composition}. ₱${product.price.toLocaleString("en-US")}.`,
    openGraph: {
      title: `${product.name} — ATELIER NŌR`,
      description: product.description,
      images: [
        {
          url: product.colors[0].image,
          width: 1000,
          height: 1333,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: product.colors[0].gallery,
    brand: {
      "@type": "Brand",
      name: "ATELIER NŌR",
    },
    material: product.composition,
    offers: {
      "@type": "Offer",
      priceCurrency: "PHP",
      price: product.price,
      availability:
        product.status === "Sold Out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}
