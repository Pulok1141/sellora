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
    color: "text-purple-200",
    bg: "bg-purple-500/12",
    border: "border-purple-300/25",
    dot: "bg-purple-300",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "text-white",
    bg: "bg-white/10",
    border: "border-white/25",
    dot: "bg-white",
  },
  PACKED: {
    label: "Packed",
    color: "text-purple-300",
    bg: "bg-purple-600/20",
    border: "border-purple-400/35",
    dot: "bg-purple-400",
  },
  SHIPPED: {
    label: "Shipped",
    color: "text-rose-200",
    bg: "bg-[#881337]/30",
    border: "border-rose-400/30",
    dot: "bg-[#BE244A]",
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-purple-100",
    bg: "bg-[#581C87]/35",
    border: "border-purple-300/35",
    dot: "bg-[#C084FC]",
  },
  RETURNED: {
    label: "Returned",
    color: "text-rose-300",
    bg: "bg-[#70102A]/40",
    border: "border-rose-500/35",
    dot: "bg-[#9B1C3A]",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-zinc-400",
    bg: "bg-zinc-500/12",
    border: "border-zinc-500/25",
    dot: "bg-zinc-400",
  },
};

export const CHANNEL_CONFIG: Record<
  string,
  { label: string; badge: string; hex: string }
> = {
  WHATSAPP: {
    label: "WhatsApp",
    badge: "bg-purple-500/15 text-purple-200 border-purple-400/30",
    hex: "#A855F7",
  },
  INSTAGRAM: {
    label: "Instagram DM",
    badge: "bg-[#881337]/30 text-rose-200 border-rose-400/30",
    hex: "#9B1C3A",
  },
  MESSENGER: {
    label: "Messenger",
    badge: "bg-white/10 text-white border-white/25",
    hex: "#D8B4FE",
  },
  TIKTOK: {
    label: "TikTok",
    badge: "bg-[#581C87]/35 text-purple-200 border-purple-400/35",
    hex: "#BE3455",
  },
  STOREFRONT: {
    label: "Mini-Store",
    badge: "bg-white/12 text-white border-white/30",
    hex: "#F5F3FF",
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
