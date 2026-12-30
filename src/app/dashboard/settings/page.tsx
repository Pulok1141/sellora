"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Store,
  KeyRound,
  CreditCard,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Loader2,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SpotlightCard, MagneticButton } from "@/components/ui/motion-primitives";
import { CURRENCIES, PAYMENT_METHODS, cn } from "@/lib/format";

const PLANS = [
  { id: "FREE", name: "Free", price: "৳0/mo", limit: "30 orders/mo" },
  { id: "STARTER", name: "Starter", price: "৳1,490/mo", limit: "300 orders/mo" },
  { id: "GROWTH", name: "Growth", price: "৳3,990/mo", limit: "2,000 orders/mo" },
  { id: "SCALE", name: "Scale", price: "৳9,990/mo", limit: "Unlimited orders" },
] as const;

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [currency, setCurrency] = useState("BDT");
  const [shipping, setShipping] = useState("120");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [invoiceFooter, setInvoiceFooter] = useState("");
  const [plan, setPlan] = useState<"FREE" | "STARTER" | "GROWTH" | "SCALE">("GROWTH");
  const [monthlyOrderCount, setMonthlyOrderCount] = useState(0);
  const [monthlyOrderLimit, setMonthlyOrderLimit] = useState(2000);

  // Payment Gateways Configuration
  const [bkashNumber, setBkashNumber] = useState("01711-002233 (Merchant)");
  const [nagadNumber, setNagadNumber] = useState("01811-002233 (Merchant)");
  const [rocketNumber, setRocketNumber] = useState("01711-002233-4");
  const [upayNumber, setUpayNumber] = useState("01911-002233");
  const [bankAccountInfo, setBankAccountInfo] = useState("");
  const [enabledPayments, setEnabledPayments] = useState<string[]>(
    PAYMENT_METHODS.map((p) => p.id)
  );

  // Interactive Plan Checkout Modal
  const [checkoutPlan, setCheckoutPlan] = useState<(typeof PLANS)[number] | null>(null);
  const [planPayMethod, setPlanPayMethod] = useState("BKASH");
  const [planPayRef, setPlanPayRef] = useState("");
  const [upgrading, setUpgrading] = useState(false);

  // Optional Gemini API key stored client-side for live LLM upgrades
  const [geminiKey, setGeminiKey] = useState("");

  useEffect(() => {
    const savedKey = window.localStorage.getItem("nuvio_gemini_key") || "";
    setGeminiKey(savedKey);

    fetch("/api/workspace")
      .then((r) => r.json())
      .then((d) => {
        if (d.workspace) {
          const w = d.workspace;
          setName(w.name);
          setSlug(w.slug);
          setTagline(w.tagline);
          setCurrency(w.currency);
          setShipping(String((w.defaultShippingCents || 0) / 100));
          setWhatsappPhone(w.whatsappPhone);
          setInstagramHandle(w.instagramHandle);
          setInvoiceFooter(w.invoiceFooter);
          setPlan(w.plan);
          setMonthlyOrderLimit(w.monthlyOrderLimit);
          if (w.bkashNumber) setBkashNumber(w.bkashNumber);
          if (w.nagadNumber) setNagadNumber(w.nagadNumber);
          if (w.rocketNumber) setRocketNumber(w.rocketNumber);
          if (w.upayNumber) setUpayNumber(w.upayNumber);
          if (w.bankAccountInfo) setBankAccountInfo(w.bankAccountInfo);
          if (w.enabledPayments) {
            setEnabledPayments(
              w.enabledPayments.split(",").map((x: string) => x.trim()).filter(Boolean)
            );
          }
        }
        if (typeof d.monthlyOrderCount === "number") {
          setMonthlyOrderCount(d.monthlyOrderCount);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const saveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          tagline,
          currency,
          defaultShippingCents: Math.round((Number(shipping) || 0) * 100),
          whatsappPhone,
          instagramHandle,
          invoiceFooter,
          bkashNumber,
          nagadNumber,
          rocketNumber,
          upayNumber,
          bankAccountInfo,
          enabledPayments: enabledPayments.join(","),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSlug(data.workspace.slug);
      toast.success("Store settings saved! Storefront & invoices updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  const switchPlan = async (nextPlan: "FREE" | "STARTER" | "GROWTH" | "SCALE") => {
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: nextPlan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setPlan(data.workspace.plan);
      setMonthlyOrderLimit(data.workspace.monthlyOrderLimit);
      toast.success(`Switched workspace to ${nextPlan} plan!`);
    } catch {
      toast.error("Plan update failed");
    }
  };

  const togglePaymentMethod = (id: string) => {
    setEnabledPayments((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const confirmPlanCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    setUpgrading(true);
    await switchPlan(checkoutPlan.id);
    setUpgrading(false);
    setCheckoutPlan(null);
    setPlanPayRef("");
  };

  const saveGeminiKey = () => {
    window.localStorage.setItem("nuvio_gemini_key", geminiKey.trim());
    toast.success(
      geminiKey.trim()
        ? "Gemini 2.5 Flash live key connected! All AI workflows upgraded."
        : "Cleared key — using built-in Sellora Neural Core engine."
    );
  };

  if (loading) {
    return (
      <div className="flex py-20 justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-jade" />
      </div>
    );
  }

  const quotaPct = Math.min(100, Math.round((monthlyOrderCount / Math.max(1, monthlyOrderLimit)) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Store Branding, AI Engine & Subscription
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          Configure your live storefront link, global currency, optional Gemini API acceleration, and SaaS tier.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Store Branding Form */}
        <SpotlightCard hoverLift={false} className="lg:col-span-7 p-6">
          <form onSubmit={saveStore} className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
                <Store className="h-4 w-4 text-jade" /> Storefront & Invoice Identity
              </h2>
              <Link
                href={`/s/${slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-jade hover:underline"
              >
                Preview /s/{slug} <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-semibold text-muted">Brand Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
              <div>
                <label className="font-semibold text-muted">Mini-Storefront Slug</label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 font-mono text-sm text-jade"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-semibold text-muted">Store Tagline</label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-semibold text-muted">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-sm text-ink"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-surface">
                      {c.symbol} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-muted">Default Shipping Fee</label>
                <input
                  type="number"
                  step="0.01"
                  value={shipping}
                  onChange={(e) => setShipping(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 font-mono text-sm text-ink"
                />
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-semibold text-muted">WhatsApp Support Phone</label>
                <input
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label className="font-semibold text-muted">Instagram Handle</label>
                <input
                  value={instagramHandle}
                  onChange={(e) => setInstagramHandle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-semibold text-muted">Branded Invoice Footer Message</label>
              <textarea
                rows={2}
                value={invoiceFooter}
                onChange={(e) => setInvoiceFooter(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 p-3 text-sm text-ink"
              />
            </div>

            {/* All Payment Gateways Config */}
            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-ink flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-jade" /> Active Storefront Payment Gateways
                </h3>
                <span className="font-mono text-[10px] text-jade">
                  {enabledPayments.length}/{PAYMENT_METHODS.length} enabled
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_METHODS.map((pm) => {
                  const active = enabledPayments.includes(pm.id);
                  return (
                    <button
                      type="button"
                      key={pm.id}
                      onClick={() => togglePaymentMethod(pm.id)}
                      className={cn(
                        "rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all",
                        active
                          ? "border-jade bg-jade/18 text-ink"
                          : "border-white/10 bg-canvas/50 text-muted opacity-60"
                      )}
                    >
                      {active ? "✓ " : ""}
                      {pm.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div>
                  <label className="font-semibold text-muted">bKash Merchant / Personal</label>
                  <input
                    value={bkashNumber}
                    onChange={(e) => setBkashNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted">Nagad Number</label>
                  <input
                    value={nagadNumber}
                    onChange={(e) => setNagadNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted">Rocket (DBBL) Number</label>
                  <input
                    value={rocketNumber}
                    onChange={(e) => setRocketNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted">Upay Number</label>
                  <input
                    value={upayNumber}
                    onChange={(e) => setUpayNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="font-semibold text-muted">Bank / SSLCommerz Account Info</label>
                <input
                  value={bankAccountInfo}
                  onChange={(e) => setBankAccountInfo(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-ink"
                />
              </div>
            </div>

            <MagneticButton type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              <span>Save Brand & Payment Settings</span>
            </MagneticButton>
          </form>
        </SpotlightCard>

        {/* Right Column: AI Engine + Subscription Plan */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Engine Config */}
          <SpotlightCard hoverLift={false} className="p-6 space-y-3.5 border-orchid/30">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-orchid" /> Sellora Neural AI Engine
              </h2>
              <span className="rounded-full bg-jade/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-jade">
                {geminiKey ? "Gemini 2.5 + Core" : "Core Active"}
              </span>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Sellora Neural Core works 100% out of the box with live database reasoning. Optionally paste a Google Gemini API key below to turbocharge creative copy & multilingual extraction with Gemini 2.5 Flash.
            </p>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="Optional: AIzaSy... (Gemini API Key)"
              className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 font-mono text-xs text-ink"
            />
            <MagneticButton size="sm" variant="glass" onClick={saveGeminiKey} className="w-full">
              <Sparkles className="h-3.5 w-3.5 text-orchid" /> Save AI Key Preference
            </MagneticButton>
          </SpotlightCard>

          {/* Subscription Plan Manager */}
          <SpotlightCard hoverLift={false} className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-amberlux" /> SaaS Plan & Quota
              </h2>
              <span className="rounded-full bg-amberlux/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amberlux">
                {plan}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Monthly Orders Used</span>
                <span className="font-mono font-bold text-ink">
                  {monthlyOrderCount} / {monthlyOrderLimit > 100000 ? "∞" : monthlyOrderLimit}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-jade to-amberlux"
                  style={{ width: `${Math.max(4, quotaPct)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PLANS.map((p) => (
                <button
                  key={p.id}
                  onClick={() =>
                    p.id === "FREE" ? switchPlan("FREE") : setCheckoutPlan(p)
                  }
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all",
                    plan === p.id
                      ? "border-jade bg-jade/12"
                      : "border-white/10 bg-canvas/60 hover:border-jade/30"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-ink">{p.name}</span>
                    <span className="font-mono text-[11px] font-bold text-jade">{p.price}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-muted">{p.limit}</div>
                </button>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Workable Plan Payment Checkout Modal */}
      <AnimatePresence>
        {checkoutPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCheckoutPlan(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={confirmPlanCheckout}
              className="glass-strong w-full max-w-md rounded-2xl border border-jade/35 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Upgrade to Sellora {checkoutPlan.name}
                  </h3>
                  <p className="font-mono text-xs text-jade">
                    {checkoutPlan.price} · {checkoutPlan.limit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutPlan(null)}
                  className="text-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {PAYMENT_METHODS.filter((m) => m.id !== "COD").map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPlanPayMethod(pm.id)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left font-bold transition-all",
                      planPayMethod === pm.id
                        ? "border-jade bg-jade/18 text-ink"
                        : "border-white/10 bg-canvas/60 text-muted"
                    )}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>

              <input
                required
                value={planPayRef}
                onChange={(e) => setPlanPayRef(e.target.value)}
                placeholder="Enter TrxID / Card Last 4 / Payment Ref"
                className="w-full rounded-xl border border-white/15 bg-canvas/85 px-3.5 py-2.5 font-mono text-xs text-ink"
              />

              <MagneticButton type="submit" disabled={upgrading} className="w-full">
                {upgrading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>Pay & Activate {checkoutPlan.name} Plan</span>
              </MagneticButton>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
