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
    color: "text-sky-800 dark:text-purple-200",
    bg: "bg-sky-500/12 dark:bg-purple-500/12",
    border: "border-sky-400/35 dark:border-purple-400/30",
    dot: "bg-sky-500 dark:bg-purple-300",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "text-blue-900 dark:text-ink",
    bg: "bg-blue-500/10 dark:bg-ink/8",
    border: "border-blue-400/30 dark:border-ink/20",
    dot: "bg-blue-600 dark:bg-ink",
  },
  PACKED: {
    label: "Packed",
    color: "text-indigo-900 dark:text-purple-300",
    bg: "bg-indigo-500/12 dark:bg-purple-600/18",
    border: "border-indigo-400/35 dark:border-purple-500/35",
    dot: "bg-indigo-600 dark:bg-purple-400",
  },
  SHIPPED: {
    label: "Shipped",
    color: "text-cyan-900 dark:text-rose-200",
    bg: "bg-cyan-500/14 dark:bg-[#881337]/30",
    border: "border-cyan-500/35 dark:border-rose-500/30",
    dot: "bg-cyan-600 dark:bg-[#9B1C3A]",
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-emerald-900 dark:text-purple-100",
    bg: "bg-emerald-500/14 dark:bg-[#581C87]/35",
    border: "border-emerald-500/35 dark:border-purple-500/35",
    dot: "bg-emerald-600 dark:bg-[#C084FC]",
  },
  RETURNED: {
    label: "Returned",
    color: "text-rose-800 dark:text-rose-300",
    bg: "bg-rose-500/12 dark:bg-[#70102A]/40",
    border: "border-rose-500/30 dark:border-rose-600/35",
    dot: "bg-rose-600 dark:bg-[#881337]",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-muted",
    bg: "bg-slate-500/10",
    border: "border-slate-400/25",
    dot: "bg-slate-400",
  },
};

export const CHANNEL_CONFIG: Record<
  string,
  { label: string; badge: string; hex: string }
> = {
  WHATSAPP: {
    label: "WhatsApp",
    badge: "bg-sky-500/14 dark:bg-purple-500/15 text-sky-900 dark:text-purple-200 border-sky-400/35 dark:border-purple-400/30",
    hex: "#0EA5E9",
  },
  INSTAGRAM: {
    label: "Instagram DM",
    badge: "bg-blue-500/14 dark:bg-[#881337]/30 text-blue-900 dark:text-rose-200 border-blue-400/35 dark:border-rose-400/30",
    hex: "#2563EB",
  },
  MESSENGER: {
    label: "Messenger",
    badge: "bg-cyan-500/14 dark:bg-ink/8 text-cyan-900 dark:text-ink border-cyan-400/35 dark:border-ink/20",
    hex: "#06B6D4",
  },
  TIKTOK: {
    label: "TikTok",
    badge: "bg-indigo-500/14 dark:bg-[#581C87]/35 text-indigo-900 dark:text-purple-200 border-indigo-400/35 dark:border-purple-400/35",
    hex: "#4F46E5",
  },
  STOREFRONT: {
    label: "Mini-Store",
    badge: "bg-jade/15 text-jade border-jade/30",
    hex: "#0284C7",
  },
};

export const PAYMENT_METHODS = [
  { id: "COD", label: "Cash on Delivery", badge: "Pay on Arrival", requiresRef: false, accent: "#0EA5E9" },
  { id: "BKASH", label: "bKash", badge: "BD Mobile Wallet", requiresRef: true, accent: "#E2136E" },
  { id: "NAGAD", label: "Nagad", badge: "BD Instant Pay", requiresRef: true, accent: "#F97316" },
  { id: "ROCKET", label: "Rocket (DBBL)", badge: "Mobile Banking", requiresRef: true, accent: "#6366F1" },
  { id: "UPAY", label: "Upay", badge: "Digital Wallet", requiresRef: true, accent: "#0284C7" },
  { id: "CARD", label: "Visa / Mastercard", badge: "Debit & Credit", requiresRef: true, accent: "#2563EB" },
  { id: "BANK_TRANSFER", label: "Bank / SSLCommerz", badge: "NPSB / BEFTN", requiresRef: true, accent: "#0D9488" },
  { id: "STRIPE_PAYPAL", label: "Stripe / PayPal", badge: "Global USD/EUR", requiresRef: true, accent: "#4F46E5" },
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
