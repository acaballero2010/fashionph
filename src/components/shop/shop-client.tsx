"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import {
  PRODUCTS,
  COLLECTION_TABS,
  MATERIALS,
  CollectionSlug,
  SizeOption,
} from "@/data/catalog";
import { ProductCard } from "@/components/product/product-card";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SortOption = "featured" | "newest" | "price-asc" | "price-desc";
type PriceRange = "all" | "under-5k" | "5k-10k" | "over-10k";

const CATEGORIES = ["Outerwear", "Tops", "Trousers", "Knitwear", "Accessories"] as const;
const SIZES: SizeOption[] = ["XS", "S", "M", "L", "XL", "OS"];
const COLOR_GROUPS = [
  { label: "Black / Ink", hex: "#1A1A19", keywords: ["black", "ink", "obsidian", "noir", "carbon"] },
  { label: "Ivory / White", hex: "#F3F1EA", keywords: ["white", "ivory", "ecru", "chalk"] },
  { label: "Sand / Oat", hex: "#D5CCB9", keywords: ["oat", "sand", "flax", "putty", "taupe"] },
  { label: "Slate / Grey", hex: "#5A5A56", keywords: ["slate", "grey", "graphite", "mineral"] },
  { label: "Earth / Brown", hex: "#5C3D28", keywords: ["espresso", "cognac", "chestnut"] },
  { label: "Blue", hex: "#CBD6DF", keywords: ["blue"] },
];

export function ShopClient() {
  const searchParams = useSearchParams();
  const paramCollection = searchParams.get("collection") as CollectionSlug | null;
  const validParamCollection =
    paramCollection && COLLECTION_TABS.includes(paramCollection)
      ? paramCollection
      : null;

  const [selectedCollection, setSelectedCollection] =
    React.useState<CollectionSlug | null>(null);
  const activeCollection: CollectionSlug =
    selectedCollection ?? validParamCollection ?? "All";
  const setActiveCollection = (tab: CollectionSlug) =>
    setSelectedCollection(tab);

  const [sortBy, setSortBy] = React.useState<SortOption>("featured");
  const [filterOpen, setFilterOpen] = React.useState(false);

  // Filter states
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = React.useState<SizeOption[]>([]);
  const [selectedColorGroup, setSelectedColorGroup] = React.useState<string | null>(null);
  const [priceRange, setPriceRange] = React.useState<PriceRange>("all");
  const [selectedMaterials, setSelectedMaterials] = React.useState<string[]>([]);

  const toggleItem = <T extends string>(
    list: T[],
    item: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedSizes([]);
    setSelectedColorGroup(null);
    setPriceRange("all");
    setSelectedMaterials([]);
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedSizes.length +
    (selectedColorGroup ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0) +
    selectedMaterials.length;

  const filteredProducts = React.useMemo(() => {
    let list = [...PRODUCTS];

    if (activeCollection !== "All") {
      list = list.filter((p) => p.collections.includes(activeCollection));
    }

    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }

    if (selectedSizes.length > 0) {
      list = list.filter((p) =>
        p.sizes.some((s) => s.inStock && selectedSizes.includes(s.size))
      );
    }

    if (selectedColorGroup) {
      const group = COLOR_GROUPS.find((g) => g.label === selectedColorGroup);
      if (group) {
        list = list.filter((p) =>
          p.colors.some((c) =>
            group.keywords.some((kw) => c.name.toLowerCase().includes(kw))
          )
        );
      }
    }

    if (priceRange === "under-5k") {
      list = list.filter((p) => p.price < 5000);
    } else if (priceRange === "5k-10k") {
      list = list.filter((p) => p.price >= 5000 && p.price <= 10000);
    } else if (priceRange === "over-10k") {
      list = list.filter((p) => p.price > 10000);
    }

    if (selectedMaterials.length > 0) {
      list = list.filter((p) => selectedMaterials.includes(p.material));
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "newest") {
      list.sort((a, b) => (a.status === "New" ? -1 : b.status === "New" ? 1 : 0));
    }

    return list;
  }, [
    activeCollection,
    selectedCategories,
    selectedSizes,
    selectedColorGroup,
    priceRange,
    selectedMaterials,
    sortBy,
  ]);

  return (
    <div className="pt-16 min-h-screen bg-white">
      {/* Collection Editorial Header */}
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            AUTUMN / WINTER 26 — COLLECTION 04
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-display-section text-[#111110]">
              {activeCollection === "All" ? "All Silhouettes" : activeCollection}
            </h1>
            <p className="text-xs uppercase tracking-[0.16em] text-[#6B6B66] tabular-nums">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Garment" : "Garments"}
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Top Filter & Collection Tab Bar */}
      <div className="sticky top-16 z-30 border-b border-[#E5E5E0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          {/* Animated Category Tabs */}
          <div
            role="tablist"
            aria-label="Collections"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar"
          >
            {COLLECTION_TABS.map((tab) => {
              const active = activeCollection === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCollection(tab)}
                  className={cn(
                    "relative min-h-[52px] shrink-0 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer",
                    active
                      ? "text-[#111110] font-medium"
                      : "text-[#6B6B66] hover:text-[#111110]"
                  )}
                >
                  {tab}
                  {active && (
                    <motion.span
                      layoutId="shop-tab-underline"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#111110]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Filter Drawer Trigger + Sort */}
          <div className="flex items-center gap-3 py-1.5">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#E5E5E0] px-4 text-[11px] uppercase tracking-[0.16em] text-[#111110] hover:border-[#111110] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 flex h-5 min-w-[20px] items-center justify-center bg-[#111110] px-1.5 text-[10px] text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <label htmlFor="shop-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[44px] border border-[#E5E5E0] bg-white px-3 text-[11px] uppercase tracking-[0.14em] text-[#111110] focus:border-[#111110] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            {selectedCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  toggleItem(selectedCategories, cat, setSelectedCategories)
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E0] bg-[#F7F6F3] px-3 text-xs text-[#111110] cursor-pointer"
              >
                <span>{cat}</span>
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            ))}
            {selectedSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => toggleItem(selectedSizes, size, setSelectedSizes)}
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E0] bg-[#F7F6F3] px-3 text-xs text-[#111110] cursor-pointer"
              >
                <span>Size {size}</span>
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            ))}
            {selectedColorGroup && (
              <button
                type="button"
                onClick={() => setSelectedColorGroup(null)}
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E0] bg-[#F7F6F3] px-3 text-xs text-[#111110] cursor-pointer"
              >
                <span>{selectedColorGroup}</span>
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            )}
            {priceRange !== "all" && (
              <button
                type="button"
                onClick={() => setPriceRange("all")}
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E0] bg-[#F7F6F3] px-3 text-xs text-[#111110] cursor-pointer"
              >
                <span>
                  {priceRange === "under-5k"
                    ? "Under ₱5,000"
                    : priceRange === "5k-10k"
                    ? "₱5,000 – ₱10,000"
                    : "₱10,000+"}
                </span>
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            )}
            {selectedMaterials.map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() =>
                  toggleItem(selectedMaterials, mat, setSelectedMaterials)
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E0] bg-[#F7F6F3] px-3 text-xs text-[#111110] cursor-pointer"
              >
                <span>{mat}</span>
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            ))}

            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-2 text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] underline underline-offset-4 hover:text-[#111110] cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>
      )}

      {/* Responsive Product Grid (4 Col Desktop, 2 Col Mobile) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-10 pb-24">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-[#E5E5E0] bg-[#F7F6F3] py-24 px-6 text-center">
            <p className="font-[var(--font-editorial)] text-3xl text-[#111110]">
              No garments match these criteria
            </p>
            <p className="mt-2 text-sm text-[#6B6B66]">
              Reset one or more filters to view the full Collection 04 archive.
            </p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                clearAllFilters();
                setActiveCollection("All");
              }}
            >
              Reset All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 4} />
            ))}
          </div>
        )}
      </section>

      {/* Slide-Over Filter Drawer */}
      <Drawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        side="left"
        title="Filter Collection"
        subtitle={`${filteredProducts.length} pieces available`}
        footer={
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={clearAllFilters}>
              Clear All
            </Button>
            <Button variant="primary" onClick={() => setFilterOpen(false)}>
              Show {filteredProducts.length} Pieces
            </Button>
          </div>
        }
      >
        <div className="space-y-8">
          {/* Category */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110] mb-3">
              Category
            </h3>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedCategories, cat, setSelectedCategories)
                    }
                    className={cn(
                      "min-h-[44px] px-4 text-xs border transition-colors cursor-pointer",
                      active
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div className="border-t border-[#E5E5E0] pt-6">
            <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110] mb-3">
              Size
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map((size) => {
                const active = selectedSizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedSizes, size, setSelectedSizes)
                    }
                    className={cn(
                      "min-h-[44px] text-xs tabular-nums border transition-colors cursor-pointer",
                      active
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Swatches */}
          <div className="border-t border-[#E5E5E0] pt-6">
            <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110] mb-3">
              Color Palette
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_GROUPS.map((group) => {
                const active = selectedColorGroup === group.label;
                return (
                  <button
                    key={group.label}
                    type="button"
                    onClick={() =>
                      setSelectedColorGroup(active ? null : group.label)
                    }
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 border px-3 text-xs transition-colors cursor-pointer text-left",
                      active
                        ? "border-[#111110] bg-[#F7F6F3] font-medium"
                        : "border-[#E5E5E0] hover:border-[#111110]"
                    )}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: group.hex }}
                    />
                    <span>{group.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div className="border-t border-[#E5E5E0] pt-6">
            <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110] mb-3">
              Price Range (PHP)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "all", label: "All Prices" },
                  { id: "under-5k", label: "Under ₱5,000" },
                  { id: "5k-10k", label: "₱5,000 – ₱10,000" },
                  { id: "over-10k", label: "₱10,000+" },
                ] as { id: PriceRange; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPriceRange(opt.id)}
                  className={cn(
                    "min-h-[44px] px-3 text-xs tabular-nums border transition-colors cursor-pointer",
                    priceRange === opt.id
                      ? "border-[#111110] bg-[#111110] text-white"
                      : "border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fabric / Material */}
          <div className="border-t border-[#E5E5E0] pt-6">
            <h3 className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#111110] mb-3">
              Fabric / Material
            </h3>
            <div className="flex flex-wrap gap-2">
              {MATERIALS.map((mat) => {
                const active = selectedMaterials.includes(mat);
                return (
                  <button
                    key={mat}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedMaterials, mat, setSelectedMaterials)
                    }
                    className={cn(
                      "min-h-[44px] px-3.5 text-xs border transition-colors cursor-pointer",
                      active
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
                    )}
                  >
                    {mat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
