"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Send, Copy, Plus, Trash2, MessageCircle, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  SpotlightCard,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/motion-primitives";
import { cn } from "@/lib/format";

interface TemplateRecord {
  id: string;
  name: string;
  category: string;
  body: string;
  usageCount: number;
}

const CAT_BADGE: Record<string, string> = {
  CONFIRMATION: "bg-jade/15 text-jade border-jade/35",
  SHIPPED: "bg-purple-500/15 text-purple-800 dark:text-purple-200 border-purple-400/35",
  COD_VERIFY: "bg-coral/15 text-coral border-coral/35",
  ABANDONED: "bg-ink/8 text-ink border-ink/20",
  VIP_PROMO: "bg-jade/15 text-jade border-jade/35",
};

export default function AutomationsPage() {
  const [templates, setTemplates] = useState<TemplateRecord[]>([]);
  const [storeName, setStoreName] = useState("Mahmudul Hasan Pulok");
  const [storeSlug, setStoreSlug] = useState("mahmudul-hasan-pulok");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("CONFIRMATION");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/templates");
      const data = await res.json();
      if (data.templates) setTemplates(data.templates);
      if (data.workspace) {
        setStoreName(data.workspace.name);
        setStoreSlug(data.workspace.slug);
      }
    } catch {
      toast.error("Failed to load templates");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const hydratePreview = (raw: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://nuvio.app";
    return raw
      .replaceAll("{{customer_name}}", "Maya Lin")
      .replaceAll("{{store_name}}", storeName)
      .replaceAll("{{order_code}}", "NV-1049")
      .replaceAll("{{total}}", "৳5,420")
      .replaceAll("{{courier}}", "UPS Ground")
      .replaceAll("{{tracking_number}}", "1Z999AA11450")
      .replaceAll("{{address}}", "428 Valencia St, San Francisco")
      .replaceAll("{{tracking_url}}", `${origin}/track/NV-1049`)
      .replaceAll("{{storefront_url}}", `${origin}/s/${storeSlug}`);
  };

  const copyTemplate = async (t: TemplateRecord) => {
    const rendered = hydratePreview(t.body);
    navigator.clipboard.writeText(rendered);
    toast.success(`Copied "${t.name}" ready to send!`);
    await fetch(`/api/templates/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incrementUsage: true }),
    });
    setTemplates((prev) =>
      prev.map((item) =>
        item.id === t.id ? { ...item, usageCount: item.usageCount + 1 } : item
      )
    );
  };

  const launchWhatsApp = (t: TemplateRecord) => {
    const rendered = hydratePreview(t.body);
    window.open(`https://wa.me/?text=${encodeURIComponent(rendered)}`, "_blank");
  };

  const createTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !body.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTemplates((prev) => [data.template, ...prev]);
      setName("");
      setBody("");
      toast.success("Template added to Automations!");
    } catch {
      toast.error("Could not save template");
    } finally {
      setSaving(false);
    }
  };

  const removeTemplate = async (id: string) => {
    await fetch(`/api/templates/${id}`, { method: "DELETE" });
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    toast.success("Template deleted");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          WhatsApp & DM Automation Studio
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          Dynamic message templates with live tracking & mini-storefront variables. Also synced automatically with Mahmudul Hasan Pulok AI.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create New Template */}
        <SpotlightCard hoverLift={false} className="lg:col-span-4 p-6 space-y-4 h-fit">
          <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-jade" />
            Create Reusable Script
          </h2>
          <form onSubmit={createTemplate} className="space-y-3 text-xs">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Template Title (e.g. Weekend Drop VIP)"
              className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
            >
              <option value="CONFIRMATION" className="bg-surface">Order Confirmation</option>
              <option value="SHIPPED" className="bg-surface">Shipped + Tracking</option>
              <option value="COD_VERIFY" className="bg-surface">COD Risk Verification</option>
              <option value="ABANDONED" className="bg-surface">Abandoned DM Nudge</option>
              <option value="VIP_PROMO" className="bg-surface">VIP Promo Broadcast</option>
            </select>
            <textarea
              required
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Hi {{customer_name}}! Your order {{order_code}} is confirmed. Track live: {{tracking_url}}"
              className="w-full rounded-xl border border-white/10 bg-canvas/80 p-3 text-sm text-ink"
            />
            <div className="flex flex-wrap gap-1">
              {[
                "{{customer_name}}",
                "{{order_code}}",
                "{{total}}",
                "{{tracking_url}}",
                "{{storefront_url}}",
              ].map((token) => (
                <button
                  type="button"
                  key={token}
                  onClick={() => setBody((b) => `${b} ${token}`.trim())}
                  className="rounded-md border border-white/10 bg-surface px-2 py-0.5 font-mono text-[10px] text-jade hover:border-jade/40"
                >
                  {token}
                </button>
              ))}
            </div>
            <MagneticButton type="submit" disabled={saving} className="w-full" size="sm">
              <Plus className="h-4 w-4" /> Save Template
            </MagneticButton>
          </form>
        </SpotlightCard>

        {/* Template Library */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="flex py-16 justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-jade" />
            </div>
          ) : (
            <StaggerContainer className="grid gap-4 sm:grid-cols-2">
              {templates.map((t) => (
                <StaggerItem key={t.id}>
                  <SpotlightCard className="flex h-full flex-col justify-between p-5 space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={cn(
                              "inline-block rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase",
                              CAT_BADGE[t.category] || "border-white/10 text-muted"
                            )}
                          >
                            {t.category}
                          </span>
                          <h3 className="mt-1.5 font-display text-base font-bold text-ink">
                            {t.name}
                          </h3>
                        </div>
                        <button
                          onClick={() => removeTemplate(t.id)}
                          className="text-muted hover:text-rose-400 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-canvas/70 p-3 text-xs leading-relaxed text-muted">
                        {hydratePreview(t.body)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <span className="font-mono text-[10px] text-muted flex items-center gap-1">
                        <Send className="h-3 w-3 text-jade" /> Used {t.usageCount}x
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => copyTemplate(t)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink hover:border-jade/40"
                        >
                          <Copy className="h-3 w-3 text-jade" /> Copy
                        </button>
                        <button
                          onClick={() => launchWhatsApp(t)}
                          className="inline-flex items-center gap-1 rounded-lg border border-jade/35 bg-jade/15 px-2.5 py-1.5 text-[11px] font-bold text-jade hover:bg-jade/25"
                        >
                          <MessageCircle className="h-3 w-3" /> WhatsApp
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </div>
    </div>
  );
}
