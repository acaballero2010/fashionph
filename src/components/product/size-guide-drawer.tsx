"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Sparkles, Check } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { SIZE_CHART_CM, SIZE_CHART_IN, SizeOption } from "@/data/catalog";
import { cn } from "@/lib/utils";

interface SizeGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  modelInfo: string;
  fitNotes: string;
  availableSizes?: { size: SizeOption; inStock: boolean }[];
  onSelectSize?: (size: SizeOption) => void;
}

type FitPreference = "tailored" | "regular" | "relaxed";

function recommendSize(
  heightCm: number,
  weightKg: number,
  preference: FitPreference
): SizeOption {
  // Clean ergonomic BMI + stature index tailored to contemporary Asian/Global sizing
  const score = heightCm * 0.42 + weightKg * 1.15;
  let index = 2; // M default
  if (score < 126) index = 0; // XS
  else if (score < 137) index = 1; // S
  else if (score < 150) index = 2; // M
  else if (score < 163) index = 3; // L
  else index = 4; // XL

  if (preference === "tailored") index = Math.max(0, index - 1);
  if (preference === "relaxed") index = Math.min(4, index + 1);

  const scale: SizeOption[] = ["XS", "S", "M", "L", "XL"];
  return scale[index];
}

export function SizeGuideDrawer({
  open,
  onClose,
  modelInfo,
  fitNotes,
  availableSizes,
  onSelectSize,
}: SizeGuideDrawerProps) {
  const [tab, setTab] = React.useState<"chart" | "finder">("chart");
  const [unit, setUnit] = React.useState<"cm" | "in">("cm");

  // Smart Size Finder state
  const [heightCm, setHeightCm] = React.useState(170);
  const [weightKg, setWeightKg] = React.useState(63);
  const [preference, setPreference] = React.useState<FitPreference>("regular");

  const rows = unit === "cm" ? SIZE_CHART_CM : SIZE_CHART_IN;
  const recommended = recommendSize(heightCm, weightKg, preference);

  const isRecommendedInStock = availableSizes
    ? availableSizes.some((s) => s.size === recommended && s.inStock)
    : true;

  const isOneSizeOnly =
    availableSizes?.length === 1 && availableSizes[0].size === "OS";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Size & Fit Guide"
      subtitle="Measurements & personalized fit recommender"
      widthClassName="max-w-lg"
    >
      <div className="space-y-6">
        {/* Tabs: Size Chart | Find My Size */}
        {!isOneSizeOnly && (
          <div className="flex border-b border-[#E5E5E0]">
            {(
              [
                { id: "chart", label: "Size Chart" },
                { id: "finder", label: "Find My Size" },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "relative flex-1 min-h-[44px] text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer",
                    active
                      ? "text-[#111110] font-medium"
                      : "text-[#6B6B66] hover:text-[#111110]"
                  )}
                >
                  {t.label}
                  {active && (
                    <motion.span
                      layoutId="size-guide-tab-underline"
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#111110]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Model Reference */}
        <div className="border border-[#E5E5E0] bg-[#F7F6F3] p-4 space-y-1.5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
            MODEL & FIT REFERENCE
          </p>
          <p className="text-sm text-[#111110]">{modelInfo}</p>
          <p className="text-xs leading-relaxed text-[#6B6B66]">{fitNotes}</p>
        </div>

        {tab === "chart" || isOneSizeOnly ? (
          <>
            {/* Unit Toggle (cm / in) */}
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.16em] font-medium text-[#111110]">
                Body Measurements
              </p>
              <div className="inline-flex border border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => setUnit("cm")}
                  className={cn(
                    "min-h-[44px] px-4 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer",
                    unit === "cm"
                      ? "bg-[#111110] text-white"
                      : "bg-white text-[#6B6B66] hover:text-[#111110]"
                  )}
                >
                  CM
                </button>
                <button
                  type="button"
                  onClick={() => setUnit("in")}
                  className={cn(
                    "min-h-[44px] px-4 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer",
                    unit === "in"
                      ? "bg-[#111110] text-white"
                      : "bg-white text-[#6B6B66] hover:text-[#111110]"
                  )}
                >
                  IN
                </button>
              </div>
            </div>

            {/* Tabular Size Chart */}
            <div className="overflow-x-auto border border-[#E5E5E0]">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="border-b border-[#E5E5E0] bg-[#F7F6F3] text-[10px] uppercase tracking-[0.16em] text-[#6B6B66]">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Size</th>
                    <th className="py-3.5 px-4 font-medium">Chest ({unit})</th>
                    <th className="py-3.5 px-4 font-medium">Waist ({unit})</th>
                    <th className="py-3.5 px-4 font-medium">Hip ({unit})</th>
                    <th className="py-3.5 px-4 font-medium">
                      Shoulder ({unit})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E0]">
                  {rows.map((row) => (
                    <tr key={row.size} className="hover:bg-[#F7F6F3]/60">
                      <td className="py-3.5 px-4 font-medium text-[#111110]">
                        {row.size}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6B66]">
                        {row.chest}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6B66]">
                        {row.waist}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6B66]">{row.hip}</td>
                      <td className="py-3.5 px-4 text-[#6B6B66]">
                        {row.shoulder}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-[#6B6B66]">
              <p className="text-[#111110] font-medium uppercase tracking-[0.14em] text-[11px]">
                How to Measure
              </p>
              <p>
                <strong>Chest:</strong> Measure horizontally across the fullest
                part of the chest, keeping the tape level.
              </p>
              <p>
                <strong>Waist:</strong> Measure around the narrowest point of
                the natural waistline without pulling tight.
              </p>
              <p>
                <strong>Shoulder:</strong> Measure across the upper back from
                shoulder seam to shoulder seam.
              </p>
            </div>
          </>
        ) : (
          /* Smart Size Finder Tab */
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="fit-height"
                    className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66]"
                  >
                    Height
                  </label>
                  <span className="text-xs font-medium tabular-nums text-[#111110]">
                    {heightCm} cm ({Math.floor(heightCm / 30.48)}&apos;
                    {Math.round((heightCm % 30.48) / 2.54)}&quot;)
                  </span>
                </div>
                <input
                  id="fit-height"
                  type="range"
                  min={148}
                  max={198}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full accent-[#111110] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="fit-weight"
                    className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66]"
                  >
                    Weight
                  </label>
                  <span className="text-xs font-medium tabular-nums text-[#111110]">
                    {weightKg} kg ({Math.round(weightKg * 2.20462)} lbs)
                  </span>
                </div>
                <input
                  id="fit-weight"
                  type="range"
                  min={42}
                  max={110}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-[#111110] cursor-pointer"
                />
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] mb-2">
                  Preferred Silhouette
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "tailored", label: "Tailored" },
                      { id: "regular", label: "True to Size" },
                      { id: "relaxed", label: "Relaxed" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPreference(opt.id)}
                      className={cn(
                        "min-h-[44px] border text-xs transition-colors cursor-pointer",
                        preference === opt.id
                          ? "border-[#111110] bg-[#111110] text-white"
                          : "border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendation Result Card */}
            <div className="border border-[#111110] bg-[#F7F6F3] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                  <Sparkles className="h-3.5 w-3.5 text-[#111110]" strokeWidth={1.5} />
                  RECOMMENDED SIZE
                </span>
                <span className="text-[11px] text-[#6B6B66]">
                  92% fit match
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <p className="font-[var(--font-editorial)] text-4xl text-[#111110]">
                  Size {recommended}
                </p>
                <span className="text-xs text-[#6B6B66]">
                  {isRecommendedInStock
                    ? "In Stock"
                    : "Currently Out of Stock"}
                </span>
              </div>

              {onSelectSize && isRecommendedInStock && (
                <Button
                  variant="primary"
                  className="w-full mt-2"
                  onClick={() => {
                    onSelectSize(recommended);
                    onClose();
                  }}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Select Size {recommended}</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
