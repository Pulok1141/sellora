"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  KeyRound,
  CreditCard,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { SpotlightCard, MagneticButton } from "@/components/ui/motion-primitives";
import { CURRENCIES, cn } from "@/lib/format";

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

  const saveGeminiKey = () => {
    window.localStorage.setItem("nuvio_gemini_key", geminiKey.trim());
    toast.success(
      geminiKey.trim()
        ? "Gemini 2.5 Flash live key connected! All AI workflows upgraded."
        : "Cleared key — using built-in Nuvio Neural Core engine."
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

            <MagneticButton type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              <span>Save Brand Configuration</span>
            </MagneticButton>
          </form>
        </SpotlightCard>

        {/* Right Column: AI Engine + Subscription Plan */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Engine Config */}
          <SpotlightCard hoverLift={false} className="p-6 space-y-3.5 border-orchid/30">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-orchid" /> Nuvio Neural AI Engine
              </h2>
              <span className="rounded-full bg-jade/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-jade">
                {geminiKey ? "Gemini 2.5 + Core" : "Core Active"}
              </span>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Nuvio Neural Core works 100% out of the box with live database reasoning. Optionally paste a Google Gemini API key below to turbocharge creative copy & multilingual extraction with Gemini 2.5 Flash.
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
                  onClick={() => switchPlan(p.id)}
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
    </div>
  );
}
