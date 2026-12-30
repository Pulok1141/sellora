"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Plus,
  Minus,
  X,
  Sparkles,
  CheckCircle2,
  Truck,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  AuroraBackdrop,
  TiltCard,
  ScrollProgressBeam,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/motion-primitives";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { InstallAppButton } from "@/components/ui/install-app-button";
import { BrandLogo } from "@/components/ui/brand-logo";
import { PAYMENT_METHODS, cn, formatMoney } from "@/lib/format";

interface StoreProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  variant: string;
  priceCents: number;
  stock: number;
  accentHex: string;
  imageUrl?: string;
  description: string;
}

interface StoreInfo {
  name: string;
  slug: string;
  tagline: string;
  currencySymbol: string;
  defaultShippingCents: number;
  instagramHandle: string;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
  upayNumber?: string;
  bankAccountInfo?: string;
  enabledPayments?: string;
}

export default function PublicStorefrontPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");

  const [cart, setCart] = useState<Record<string, number>>({});
  const [bagOpen, setBagOpen] = useState(false);

  // Checkout fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const [paymentReference, setPaymentReference] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/public/store/${params.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setStore(d.store);
          setProducts(d.products);
        }
      })
      .finally(() => setLoading(false));
  }, [params.slug]);

  const addToCart = (id: string, maxStock: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + 1;
      if (next > maxStock) {
        toast.error(`Only ${maxStock} left in stock`);
        return prev;
      }
      toast.success("Added to bag!");
      return { ...prev, [id]: next };
    });
  };

  const updateCartQty = (id: string, delta: number, maxStock: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const clone = { ...prev };
        delete clone[id];
        return clone;
      }
      if (next > maxStock) return prev;
      return { ...prev, [id]: next };
    });
  };

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const product = products.find((p) => p.id === id);
      return product ? { product, qty } : null;
    })
    .filter((x): x is { product: StoreProduct; qty: number } => Boolean(x));

  const bagCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const subtotalCents = cartItems.reduce((s, i) => s + i.product.priceCents * i.qty, 0);
  const shippingCents = store?.defaultShippingCents ?? 12000;
  const totalCents = subtotalCents + (bagCount > 0 ? shippingCents : 0);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/store/${params.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingAddress,
          paymentMethod,
          paymentReference,
          items: cartItems.map((i) => ({ productId: i.product.id, quantity: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Order ${data.orderCode} placed! Opening live tracker...`);
      router.push(`/track/${data.orderCode}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center">
        <AuroraBackdrop />
        <Loader2 className="h-8 w-8 animate-spin text-jade" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <AuroraBackdrop />
        <h1 className="font-display text-2xl font-bold text-ink">Storefront Not Found</h1>
        <Link href="/" className="mt-4 text-xs font-bold text-jade hover:underline">
          Launch your own Mini-Storefront on Nuvio OS →
        </Link>
      </div>
    );
  }

  const sym = store.currencySymbol || "৳";
  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];
  const visible = products.filter((p) => category === "ALL" || p.category === category);

  return (
    <div className="relative min-h-screen pb-24">
      <ScrollProgressBeam />
      <AuroraBackdrop />

      {/* Storefront Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <BrandLogo compact />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-jade shadow-jade-glow" />
                <h1 className="truncate font-display text-lg sm:text-xl font-bold text-ink">
                  {store.name}
                </h1>
              </div>
              <p className="truncate text-[11px] text-muted">{store.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PaletteSwitcher compact />
            <InstallAppButton variant="compact" className="hidden md:inline-flex" />
            <MagneticButton size="sm" onClick={() => setBagOpen(true)}>
              <ShoppingBag className="h-4 w-4" />
              <span>Bag ({bagCount})</span>
              {bagCount > 0 && (
                <span className="hidden sm:inline font-mono font-bold">
                  · {formatMoney(totalCents, sym)}
                </span>
              )}
            </MagneticButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 space-y-7">
        {/* Cinematic Storefront Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-jade/25 shadow-2xl"
        >
          <img
            src="/images/hero-commerce.jpg"
            alt={store.name}
            className="h-48 sm:h-64 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/55 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-2 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-jade/40 bg-canvas/80 backdrop-blur-md px-3 py-1 font-mono text-[10px] font-bold uppercase text-jade">
                <Sparkles className="h-3 w-3" /> Official Verified Drop Store
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink">
                {store.name} Collection
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-xl border border-white/15 bg-canvas/80 backdrop-blur-md px-3 py-1.5 font-mono text-ink">
                Express {formatMoney(shippingCents, sym)}
              </span>
              <span className="rounded-xl border border-jade/30 bg-canvas/80 backdrop-blur-md px-3 py-1.5 font-semibold text-jade">
                COD + Live Tracking
              </span>
            </div>
          </div>
        </motion.div>
        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-bold transition-all",
                  category === cat
                    ? "border-transparent bg-gradient-to-r from-[#6D28D9] to-[#881337] text-white"
                    : "border-white/10 bg-surface/70 text-muted hover:text-ink"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Truck className="h-3.5 w-3.5 text-jade" />
            <span>Express shipping {formatMoney(shippingCents, sym)} · Live tracking included</span>
          </div>
        </div>

        {/* Product Showcase */}
        <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => {
            const inBag = cart[p.id] || 0;
            const outOfStock = p.stock <= 0;

            return (
              <StaggerItem key={p.id}>
                <TiltCard className="flex h-full flex-col justify-between overflow-hidden p-4 sm:p-5">
                  <div>
                    <div
                      className="relative mb-4 flex aspect-square items-end justify-between overflow-hidden rounded-2xl border border-white/10 p-3.5"
                      style={{
                        background: `linear-gradient(135deg, ${p.accentHex}35 0%, rgba(11,20,29,0.92) 100%)`,
                      }}
                    >
                      {p.imageUrl && (
                        <>
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-canvas/85 via-transparent to-transparent" />
                        </>
                      )}
                      <span className="relative z-10 rounded-full bg-canvas/85 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold uppercase text-ink border border-white/10">
                        {p.category}
                      </span>
                      <span
                        className={cn(
                          "relative z-10 rounded-full bg-canvas/85 backdrop-blur-md px-2.5 py-0.5 font-mono text-[10px] font-bold border border-white/10",
                          outOfStock ? "text-coral" : "text-jade"
                        )}
                      >
                        {outOfStock ? "Sold Out" : `${p.stock} left`}
                      </span>
                    </div>

                    <div className="text-[11px] text-muted">{p.variant}</div>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-ink">{p.name}</h2>
                    {p.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted line-clamp-2">
                        {p.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="font-mono text-xl font-bold text-ink">
                      {formatMoney(p.priceCents, sym)}
                    </span>

                    {inBag > 0 ? (
                      <div className="flex items-center gap-2 rounded-xl border border-jade/40 bg-jade/15 px-2 py-1">
                        <button
                          onClick={() => updateCartQty(p.id, -1, p.stock)}
                          className="p-1 text-jade"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono text-xs font-bold text-ink px-1">{inBag}</span>
                        <button
                          onClick={() => updateCartQty(p.id, 1, p.stock)}
                          className="p-1 text-jade"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <MagneticButton
                        size="sm"
                        disabled={outOfStock}
                        onClick={() => addToCart(p.id, p.stock)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{outOfStock ? "Sold Out" : "Add to Bag"}</span>
                      </MagneticButton>
                    )}
                  </div>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Viral SaaS Footer */}
        <div className="pt-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-surface/75 px-4 py-2 text-xs text-muted hover:border-jade/40 hover:text-jade"
          >
            <Sparkles className="h-3.5 w-3.5 text-jade" />
            <span>
              Instant Storefront Powered by <strong className="text-ink">Nuvio OS</strong>
            </span>
          </Link>
        </div>
      </main>

      {/* Slide-out Checkout Drawer */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-jade/30 p-6"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-display text-lg font-bold text-ink">
                    15-Second Checkout ({bagCount})
                  </h2>
                  <button onClick={() => setBagOpen(false)} className="text-muted hover:text-ink">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {cartItems.length === 0 ? (
                  <p className="py-10 text-center text-xs text-muted">
                    Your bag is empty. Add items from the shop to checkout!
                  </p>
                ) : (
                  <>
                    <div className="space-y-2.5">
                      {cartItems.map(({ product, qty }) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/70 p-3 text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-ink truncate">{product.name}</div>
                            <div className="font-mono text-jade">
                              {formatMoney(product.priceCents * qty, sym)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateCartQty(product.id, -1, product.stock)}
                              className="rounded-lg border border-white/10 p-1 text-muted hover:text-ink"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono font-bold text-ink">{qty}</span>
                            <button
                              onClick={() => updateCartQty(product.id, 1, product.stock)}
                              className="rounded-lg border border-white/10 p-1 text-muted hover:text-ink"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={submitOrder} className="space-y-3 border-t border-white/10 pt-4 text-xs">
                      <input
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your Full Name"
                        className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                      />
                      <input
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="WhatsApp / Mobile Number"
                        className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 font-mono text-sm text-ink"
                      />
                      <textarea
                        required
                        rows={2}
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Full Street Address, Apt & City"
                        className="w-full rounded-xl border border-white/10 bg-canvas/80 p-3 text-sm text-ink"
                      />

                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          Select Payment Method
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {PAYMENT_METHODS.filter((pm) =>
                            !store.enabledPayments
                              ? true
                              : store.enabledPayments.split(",").includes(pm.id)
                          ).map((pm) => (
                            <button
                              type="button"
                              key={pm.id}
                              onClick={() => setPaymentMethod(pm.id)}
                              className={cn(
                                "rounded-xl border px-2.5 py-2 text-left transition-all",
                                paymentMethod === pm.id
                                  ? "border-jade bg-jade/18 text-ink font-bold"
                                  : "border-white/10 bg-canvas/60 text-muted hover:text-ink"
                              )}
                            >
                              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: pm.accent }}
                                />
                                <span className="truncate">{pm.label}</span>
                              </div>
                              <div className="text-[9px] text-muted truncate mt-0.5">
                                {pm.badge}
                              </div>
                            </button>
                          ))}
                        </div>

                        {paymentMethod !== "COD" && (
                          <div className="rounded-xl border border-jade/30 bg-jade/10 p-3 space-y-2 text-[11px]">
                            <div className="font-semibold text-ink">
                              {paymentMethod === "BKASH" && `Send Money / Payment to bKash: ${store.bkashNumber || "01711-002233"}`}
                              {paymentMethod === "NAGAD" && `Send Money / Payment to Nagad: ${store.nagadNumber || "01811-002233"}`}
                              {paymentMethod === "ROCKET" && `Send Money to Rocket: ${store.rocketNumber || "01711-002233-4"}`}
                              {paymentMethod === "UPAY" && `Send Money to Upay: ${store.upayNumber || "01911-002233"}`}
                              {paymentMethod === "BANK_TRANSFER" && `Bank / SSLCommerz: ${store.bankAccountInfo || "City Bank PLC"}`}
                              {paymentMethod === "CARD" && "Visa / Mastercard / Amex Instant Verification"}
                              {paymentMethod === "STRIPE_PAYPAL" && "International Stripe / PayPal Express Checkout"}
                            </div>
                            <input
                              required
                              value={paymentReference}
                              onChange={(e) => setPaymentReference(e.target.value)}
                              placeholder={
                                paymentMethod === "CARD"
                                  ? "Card Last 4 Digits / Approval Ref (e.g. VISA-4242)"
                                  : "Enter Transaction ID / TrxID (e.g. BKS9A28F1K)"
                              }
                              className="w-full rounded-lg border border-white/15 bg-canvas/90 px-3 py-2 font-mono text-xs text-ink"
                            />
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl border border-white/10 bg-canvas/70 p-3.5 space-y-1.5">
                        <div className="flex justify-between text-muted">
                          <span>Subtotal</span>
                          <span className="font-mono">{formatMoney(subtotalCents, sym)}</span>
                        </div>
                        <div className="flex justify-between text-muted">
                          <span>Express Delivery</span>
                          <span className="font-mono">{formatMoney(shippingCents, sym)}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-ink">
                          <span>Total Due</span>
                          <span className="font-mono text-jade">{formatMoney(totalCents, sym)}</span>
                        </div>
                      </div>

                      <MagneticButton type="submit" disabled={submitting} className="w-full" size="lg">
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        <span>Place Order & Get Live Tracking</span>
                        <ArrowRight className="h-4 w-4" />
                      </MagneticButton>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
