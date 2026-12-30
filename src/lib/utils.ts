import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type CurrencyCode = "PHP" | "USD" | "EUR" | "GBP";

export const CURRENCIES: Record<
  CurrencyCode,
  { symbol: string; rate: number; label: string; region: string }
> = {
  PHP: { symbol: "₱", rate: 1, label: "PHP (₱)", region: "Philippines" },
  USD: { symbol: "$", rate: 1 / 56.5, label: "USD ($)", region: "United States" },
  EUR: { symbol: "€", rate: 0.92 / 56.5, label: "EUR (€)", region: "European Union" },
  GBP: { symbol: "£", rate: 0.79 / 56.5, label: "GBP (£)", region: "United Kingdom" },
};

export function formatPrice(phpAmount: number, currency: CurrencyCode = "PHP"): string {
  const { symbol, rate } = CURRENCIES[currency];
  const converted = Math.round(phpAmount * rate);
  return `${symbol}${converted.toLocaleString("en-US")}`;
}
