"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Cpu,
  CheckCircle2,
  Plus,
  Trash2,
  FileText,
  ExternalLink,
  Copy,
  Loader2,
  ArrowRight,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { SpotlightCard, MagneticButton, NeuralOrb } from "@/components/ui/motion-primitives";
import { CHANNEL_CONFIG, cn, formatMoney } from "@/lib/format";
import type { ParsedOrderItem, ParsedOrderResult } from "@/lib/ai-parser";

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  variant: string;
  priceCents: number;
  costCents: number;
  stock: number;
}

const SAMPLE_DMS = [
  {
    label: "WhatsApp Multi-Item COD",
    channel: "WHATSAPP",
    text: "Assalamu alaikum / Hi! Name: Nadia Rahman, Phone: +1 415-920-4411. Please send 2 Aurora Silk Oversized Hoodies and 1 Solaris Glow Peptide Serum to 450 Sutter St Apt 12, San Francisco. Cash on delivery, please call before delivery!",
  },
  {
    label: "Instagram VIP Prepaid",
    channel: "INSTAGRAM",
    text: "Heyy I'm Jordan Park (+1 646-771-3829) — just paid via card! Send 2 Velvet Linen Resort Shirts + 1 Noir Amber Soy Candle to 220 Kent Ave Brooklyn. Gift wrap if possible!",
  },
  {
    label: "TikTok Skincare Rush",
    channel: "TIKTOK",
    text: "Need 2 Botanical Cloud Lip Tint Trios and 1 Solaris Serum urgent today! Name: Sofia Kim 310-558-1904 Address: 780 Abbot Kinney Blvd Los Angeles COD",
  },
  {
    label: "Messenger Accessories",
    channel: "MESSENGER",
    text: "Order 1 AeroTech Minimalist Crossbody and 2 Obsidian Matte MagSafe Wallets for Tariq Ahmed, 512-402-8812, 1400 South Congress Ave Austin TX, prepaid bank transfer done",
  },
];

export default function AiParserPage() {
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("৳");
  const [defaultShippingCents, setDefaultShippingCents] = useState(12000);

  const [channel, setChannel] = useState("WHATSAPP");
  const [message, setMessage] = useState(SAMPLE_DMS[0].text);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable structured form
  const [parsedMeta, setParsedMeta] = useState<ParsedOrderResult | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "COD" | "BKASH" | "NAGAD" | "ROCKET" | "UPAY" | "PREPAID" | "CARD" | "BANK_TRANSFER" | "STRIPE_PAYPAL"
  >("COD");
  const [paymentStatus, setPaymentStatus] = useState<"UNPAID" | "PAID">("UNPAID");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ParsedOrderItem[]>([]);

  const [createdOrder, setCreatedOrder] = useState<{
    id: string;
    orderCode: string;
    totalCents: number;
    customerName: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        if (d.products) setProducts(d.products);
        if (d.workspace) {
          setCurrencySymbol(d.workspace.currencySymbol || "৳");
          setDefaultShippingCents(d.workspace.defaultShippingCents ?? 12000);
        }
      })
      .catch(() => {});
  }, []);

  const handleScan = async (overrideMsg?: string, overrideChannel?: string) => {
    const text = overrideMsg ?? message;
    const ch = overrideChannel ?? channel;
    if (text.trim().length < 5) {
      toast.error("Paste a customer chat message first");
      return;
    }
    setScanning(true);
    setCreatedOrder(null);

    try {
      const res = await fetch("/api/ai/parse-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, channel: ch }),
      });
      const data: ParsedOrderResult = await res.json();
      if (!res.ok) throw new Error("Extraction failed");

      setParsedMeta(data);
      setCustomerName(data.customerName);
      setCustomerPhone(data.customerPhone);
      setShippingAddress(data.shippingAddress);
      setPaymentMethod(data.paymentMethod);
      setPaymentStatus(data.paymentStatus);
      setNotes(data.notes);
      setItems(data.items);
      toast.success(`Neural extraction complete (${data.confidence}% confidence)`);
    } catch {
      toast.error("Could not extract order — check message format");
    } finally {
      setScanning(false);
    }
  };

  const subtotalCents = items.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0);
  const costCents = items.reduce((s, i) => s + i.unitCostCents * i.quantity, 0);
  const totalCents = subtotalCents + defaultShippingCents;
  const estProfitCents = subtotalCents - costCents;

  const handleCreateOrder = async () => {
    if (!customerName.trim() || !shippingAddress.trim() || items.length === 0) {
      toast.error("Customer name, address, and at least 1 product are required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingAddress,
          channel,
          status: paymentStatus === "PAID" ? "CONFIRMED" : "PENDING",
          paymentMethod,
          paymentStatus,
          shippingCents: defaultShippingCents,
          sourceMessage: message,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            variant: i.variant,
            sku: i.sku,
            quantity: i.quantity,
            unitPriceCents: i.unitPriceCents,
            unitCostCents: i.unitCostCents,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order creation failed");

      setCreatedOrder(data.order);
      toast.success(`Order ${data.order.orderCode} created & inventory synced!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save order");
    } finally {
      setSaving(false);
    }
  };

  const addCatalogItem = () => {
    const p = products[0];
    if (!p) return;
    setItems((prev) => [
      ...prev,
      {
        productId: p.id,
        productName: p.name,
        variant: p.variant,
        sku: p.sku,
        quantity: 1,
        unitPriceCents: p.priceCents,
        unitCostCents: p.costCents,
        inStock: p.stock,
        matchConfidence: 100,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <NeuralOrb size="md" />
          <div>
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              AI Chat-to-Order Extractor
            </h1>
            <p className="text-xs text-muted sm:text-sm">
              Paste raw WhatsApp, Instagram, Messenger, or TikTok DMs → auto-match live SKUs, deduct stock, generate invoice & tracking link.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Raw DM Input Studio */}
        <SpotlightCard hoverLift={false} className="lg:col-span-5 p-6 space-y-4 relative overflow-hidden">
          <AnimatePresence>
            {scanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-20 bg-jade/5"
              >
                <div className="animate-scan-beam h-24 w-full bg-gradient-to-b from-transparent via-jade/35 to-transparent" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted">
              1. Source Social Channel
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["WHATSAPP", "INSTAGRAM", "MESSENGER", "TIKTOK"] as const).map((ch) => (
                <button
                  key={ch}
                  onClick={() => setChannel(ch)}
                  className={cn(
                    "rounded-xl border py-2 text-[11px] font-bold transition-all",
                    channel === ch
                      ? "border-jade/50 bg-jade/15 text-jade"
                      : "border-white/10 bg-canvas/60 text-muted hover:text-ink"
                  )}
                >
                  {CHANNEL_CONFIG[ch].label.replace(" DM", "")}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted">
              Quick Sample Conversations
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_DMS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => {
                    setChannel(s.channel);
                    setMessage(s.text);
                    handleScan(s.text, s.channel);
                  }}
                  className="rounded-full border border-white/10 bg-surface-elevated/80 px-2.5 py-1 text-[11px] text-muted hover:border-jade/40 hover:text-jade transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted">
              2. Paste Customer Chat Message
            </label>
            <textarea
              rows={7}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste full chat thread with items, address, phone number..."
              className="w-full rounded-2xl border border-white/10 bg-canvas/85 p-4 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
            />
          </div>

          <MagneticButton
            onClick={() => handleScan()}
            disabled={scanning}
            className="w-full"
            size="lg"
          >
            {scanning ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Neural Scanning Chat...</span>
              </>
            ) : (
              <>
                <Cpu className="h-5 w-5" />
                <span>Extract Structured Order</span>
                <Sparkles className="h-4 w-4" />
              </>
            )}
          </MagneticButton>
        </SpotlightCard>

        {/* Right: Structured Order Preview & Confirmation */}
        <SpotlightCard hoverLift={false} className="lg:col-span-7 p-6">
          <AnimatePresence mode="wait">
            {createdOrder ? (
              <motion.div
                key="created"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full flex-col items-center justify-center py-8 text-center space-y-5"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-jade/40 bg-jade/15 text-jade shadow-jade-glow">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <div>
                  <div className="font-mono text-sm font-bold text-jade">
                    {createdOrder.orderCode}
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-ink">
                    Order Synced & Stock Deducted!
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Created for <strong>{createdOrder.customerName}</strong> · Total{" "}
                    <strong className="text-ink">
                      {formatMoney(createdOrder.totalCents, currencySymbol)}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <Link href={`/invoice/${createdOrder.orderCode}`} target="_blank">
                    <MagneticButton size="sm">
                      <FileText className="h-4 w-4" />
                      <span>Open Branded Invoice</span>
                    </MagneticButton>
                  </Link>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/track/${createdOrder.orderCode}`
                      );
                      toast.success("Live customer tracking link copied!");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl glass-panel px-4 py-2 text-xs font-bold text-jade hover:border-jade/50"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Tracking Link
                  </button>
                  <Link
                    href={`/track/${createdOrder.orderCode}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-xl glass-panel px-4 py-2 text-xs font-bold text-ink hover:border-jade/50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> View Live Tracker
                  </Link>
                </div>

                <button
                  onClick={() => {
                    setCreatedOrder(null);
                    setParsedMeta(null);
                    setMessage("");
                  }}
                  className="text-xs font-semibold text-muted hover:text-jade pt-2"
                >
                  Parse another DM order →
                </button>
              </motion.div>
            ) : parsedMeta ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold text-ink">
                      Extracted Order Draft
                    </span>
                    <span className="rounded-full bg-jade/15 border border-jade/35 px-2.5 py-0.5 font-mono text-[10px] font-bold text-jade">
                      {parsedMeta.confidence}% Confidence
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase text-muted">
                    Engine: {parsedMeta.engine}
                  </span>
                </div>

                {/* Extracted Intelligence Signals */}
                <div className="flex flex-wrap gap-1.5">
                  {parsedMeta.signals.map((sig, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full border border-orchid/30 bg-orchid/10 px-2.5 py-0.5 text-[10px] font-semibold text-orchid"
                    >
                      <Zap className="h-2.5 w-2.5" /> {sig}
                    </span>
                  ))}
                </div>

                {/* Customer Fields */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Customer Name</label>
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-sm text-ink focus:border-jade/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Phone Number</label>
                    <input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-sm text-ink focus:border-jade/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted">Delivery Address</label>
                  <input
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-sm text-ink focus:border-jade/50 focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as typeof paymentMethod)
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-xs text-ink"
                    >
                      <option value="COD" className="bg-surface">Cash on Delivery (COD)</option>
                      <option value="BKASH" className="bg-surface">bKash</option>
                      <option value="NAGAD" className="bg-surface">Nagad</option>
                      <option value="ROCKET" className="bg-surface">Rocket (DBBL)</option>
                      <option value="UPAY" className="bg-surface">Upay</option>
                      <option value="PREPAID" className="bg-surface">Prepaid / Wallet</option>
                      <option value="CARD" className="bg-surface">Visa / Mastercard</option>
                      <option value="BANK_TRANSFER" className="bg-surface">Bank / SSLCommerz</option>
                      <option value="STRIPE_PAYPAL" className="bg-surface">Stripe / PayPal</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Payment Status</label>
                    <select
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value as typeof paymentStatus)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-xs text-ink"
                    >
                      <option value="UNPAID" className="bg-surface">Unpaid (Collect COD)</option>
                      <option value="PAID" className="bg-surface">Paid</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Special Notes</label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Gift wrap, rush..."
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-xs text-ink"
                    />
                  </div>
                </div>

                {/* Matched Line Items */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Matched Catalog SKUs
                    </label>
                    <button
                      type="button"
                      onClick={addCatalogItem}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-jade hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add SKU
                    </button>
                  </div>

                  <div className="space-y-2">
                    {items.map((it, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-canvas/65 p-2.5"
                      >
                        <select
                          value={it.productId || ""}
                          onChange={(e) => {
                            const found = products.find((p) => p.id === e.target.value);
                            if (!found) return;
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? {
                                      ...row,
                                      productId: found.id,
                                      productName: found.name,
                                      variant: found.variant,
                                      sku: found.sku,
                                      unitPriceCents: found.priceCents,
                                      unitCostCents: found.costCents,
                                      inStock: found.stock,
                                    }
                                  : row
                              )
                            );
                          }}
                          className="flex-1 min-w-[180px] rounded-lg border border-white/10 bg-surface px-2.5 py-1.5 text-xs text-ink"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id} className="bg-surface">
                              {p.name} ({p.stock} in stock · {formatMoney(p.priceCents, currencySymbol)})
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          min={1}
                          value={it.quantity}
                          onChange={(e) => {
                            const qty = Math.max(1, Number(e.target.value) || 1);
                            setItems((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, quantity: qty } : row))
                            );
                          }}
                          className="w-16 rounded-lg border border-white/10 bg-surface px-2 py-1.5 text-center font-mono text-xs text-ink"
                        />

                        <span className="w-20 text-right font-mono text-xs font-bold text-jade">
                          {formatMoney(it.unitPriceCents * it.quantity, currencySymbol)}
                        </span>

                        <button
                          onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded-lg p-1.5 text-muted hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals + Commit */}
                <div className="flex flex-col gap-3 rounded-2xl border border-jade/25 bg-gradient-to-r from-jade/10 via-surface/70 to-amberlux/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-5 text-xs">
                    <div>
                      <div className="text-muted">Order Total</div>
                      <div className="font-mono text-xl font-bold text-ink">
                        {formatMoney(totalCents, currencySymbol)}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted">Est. Profit</div>
                      <div className="font-mono text-lg font-bold text-jade">
                        +{formatMoney(estProfitCents, currencySymbol)}
                      </div>
                    </div>
                  </div>

                  <MagneticButton onClick={handleCreateOrder} disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    <span>Create Order & Sync Stock</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </div>
              </motion.div>
            ) : (
              <div className="flex h-full min-h-[400px] flex-col items-center justify-center text-center space-y-3">
                <NeuralOrb size="lg" />
                <h3 className="font-display text-lg font-bold text-ink">
                  Ready To Extract Your Next Social Order
                </h3>
                <p className="max-w-sm text-xs text-muted">
                  Click any sample DM on the left or paste a real WhatsApp/Instagram conversation, then hit{" "}
                  <strong className="text-jade">Extract Structured Order</strong>.
                </p>
              </div>
            )}
          </AnimatePresence>
        </SpotlightCard>
      </div>
    </div>
  );
}
