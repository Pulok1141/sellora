import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(cents: number, symbol = "৳"): string {
  const negative = cents < 0;
  const abs = Math.abs(cents) / 100;
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${negative ? "-" : ""}${symbol}${formatted}`;
}

export function formatCompactMoney(cents: number, symbol = "৳"): string {
  const value = cents / 100;
  if (Math.abs(value) >= 1_000_000) {
    return `${symbol}${(value / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 10_000) {
    return `${symbol}${(value / 1_000).toFixed(1)}k`;
  }
  return formatMoney(cents, symbol);
}

export function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const suffix = chars[Math.floor(Math.random() * chars.length)];
  return `NV-${num}${suffix}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  PENDING: {
    label: "Pending",
    color: "text-amber-300",
    bg: "bg-amber-500/12",
    border: "border-amber-400/30",
    dot: "bg-amber-400",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "text-cyan-300",
    bg: "bg-cyan-500/12",
    border: "border-cyan-400/30",
    dot: "bg-cyan-400",
  },
  PACKED: {
    label: "Packed",
    color: "text-purple-300",
    bg: "bg-purple-500/12",
    border: "border-purple-400/30",
    dot: "bg-purple-400",
  },
  SHIPPED: {
    label: "Shipped",
    color: "text-orange-300",
    bg: "bg-orange-500/12",
    border: "border-orange-400/30",
    dot: "bg-orange-400",
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-emerald-300",
    bg: "bg-emerald-500/12",
    border: "border-emerald-400/30",
    dot: "bg-emerald-400",
  },
  RETURNED: {
    label: "Returned",
    color: "text-rose-300",
    bg: "bg-rose-500/12",
    border: "border-rose-400/30",
    dot: "bg-rose-400",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-slate-400",
    bg: "bg-slate-500/12",
    border: "border-slate-500/30",
    dot: "bg-slate-400",
  },
};

export const CHANNEL_CONFIG: Record<
  string,
  { label: string; badge: string; hex: string }
> = {
  WHATSAPP: {
    label: "WhatsApp",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    hex: "#14F1C9",
  },
  INSTAGRAM: {
    label: "Instagram DM",
    badge: "bg-pink-500/15 text-pink-300 border-pink-400/30",
    hex: "#F472B6",
  },
  MESSENGER: {
    label: "Messenger",
    badge: "bg-sky-500/15 text-sky-300 border-sky-400/30",
    hex: "#38BDF8",
  },
  TIKTOK: {
    label: "TikTok",
    badge: "bg-orange-500/15 text-orange-300 border-orange-400/30",
    hex: "#FF6B4A",
  },
  STOREFRONT: {
    label: "Mini-Store",
    badge: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    hex: "#FFB84D",
  },
};

export const PAYMENT_METHODS = [
  { id: "COD", label: "Cash on Delivery", badge: "Pay on Arrival", requiresRef: false, accent: "#C084FC" },
  { id: "BKASH", label: "bKash", badge: "BD Mobile Wallet", requiresRef: true, accent: "#E2136E" },
  { id: "NAGAD", label: "Nagad", badge: "BD Instant Pay", requiresRef: true, accent: "#F97316" },
  { id: "ROCKET", label: "Rocket (DBBL)", badge: "Mobile Banking", requiresRef: true, accent: "#8B5CF6" },
  { id: "UPAY", label: "Upay", badge: "Digital Wallet", requiresRef: true, accent: "#FACC15" },
  { id: "CARD", label: "Visa / Mastercard", badge: "Debit & Credit", requiresRef: true, accent: "#38BDF8" },
  { id: "BANK_TRANSFER", label: "Bank / SSLCommerz", badge: "NPSB / BEFTN", requiresRef: true, accent: "#10B981" },
  { id: "STRIPE_PAYPAL", label: "Stripe / PayPal", badge: "Global USD/EUR", requiresRef: true, accent: "#818CF8" },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

export const CURRENCIES = [
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
];
