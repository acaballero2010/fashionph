import { CartItem } from "@/context/store-context";

export type DeliveryMethodId = "metro-sameday" | "provincial-express" | "studio-pickup";

export type PaymentMethodId = "gcash-maya" | "card" | "cod" | "bnpl";

export interface DeliveryOption {
  id: DeliveryMethodId;
  name: string;
  eta: string;
  courier: string;
  baseFeePhp: number;
}

export interface VoucherDefinition {
  code: string;
  label: string;
  type: "percent" | "fixed" | "free-shipping";
  value: number;
  minSubtotalPhp?: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  barangay: string;
  city: string;
  region: string;
  postalCode: string;
  notes?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: "Confirmed" | "Packing" | "In Transit" | "Delivered";
  trackingNumber?: string;
  items: CartItem[];
  address: ShippingAddress;
  deliveryMethod: DeliveryOption;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  subtotalPhp: number;
  discountPhp: number;
  shippingPhp: number;
  totalPhp: number;
  voucherCode?: string;
}

export const PH_REGIONS = [
  "Metro Manila (NCR)",
  "CALABARZON (Cavite, Laguna, Batangas, Rizal)",
  "Central Luzon (Pampanga, Bulacan, Clark)",
  "Cordillera (Baguio / Benguet)",
  "Central Visayas (Cebu / Bohol)",
  "Western Visayas (Iloilo / Bacolod)",
  "Davao Region (Davao City)",
  "Northern Mindanao (Cagayan de Oro)",
] as const;

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: "metro-sameday",
    name: "Metro Manila Express",
    eta: "Same-day or next business day",
    courier: "Atelier Van / GrabExpress",
    baseFeePhp: 180,
  },
  {
    id: "provincial-express",
    name: "Nationwide Express Courier",
    eta: "2–4 business days",
    courier: "LBC / J&T Express",
    baseFeePhp: 250,
  },
  {
    id: "studio-pickup",
    name: "Atelier Studio Pickup",
    eta: "Ready within 3 hours",
    courier: "Rockwell / Greenbelt, Makati",
    baseFeePhp: 0,
  },
];

export const VOUCHERS: VoucherDefinition[] = [
  {
    code: "NOR10",
    label: "10% off Collection 04",
    type: "percent",
    value: 10,
  },
  {
    code: "WELCOME500",
    label: "₱500 off orders ₱4,000+",
    type: "fixed",
    value: 500,
    minSubtotalPhp: 4000,
  },
  {
    code: "FREESHIP",
    label: "Complimentary Express Shipping",
    type: "free-shipping",
    value: 0,
  },
];

export function evaluateVoucher(
  rawCode: string,
  subtotalPhp: number
): { valid: true; voucher: VoucherDefinition; discountPhp: number } | { valid: false; error: string } {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: "Enter a voucher code." };
  }

  const found = VOUCHERS.find((v) => v.code === normalized);
  if (!found) {
    return {
      valid: false,
      error: "Invalid code. Try NOR10, WELCOME500, or FREESHIP.",
    };
  }

  if (found.minSubtotalPhp && subtotalPhp < found.minSubtotalPhp) {
    return {
      valid: false,
      error: `${found.code} requires a minimum spend of ₱${found.minSubtotalPhp.toLocaleString("en-US")}.`,
    };
  }

  let discountPhp = 0;
  if (found.type === "percent") {
    discountPhp = Math.round((subtotalPhp * found.value) / 100);
  } else if (found.type === "fixed") {
    discountPhp = found.value;
  }

  return { valid: true, voucher: found, discountPhp };
}

export function generateOrderId(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `NR-26-${random}`;
}

export function getPaymentLabel(method: PaymentMethodId): string {
  switch (method) {
    case "gcash-maya":
      return "GCash / Maya / QRPh";
    case "card":
      return "Credit / Debit Card";
    case "cod":
      return "Cash on Delivery (COD)";
    case "bnpl":
      return "Atome / BillEase (0% 3-Mo)";
  }
}
