"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ShieldAlert,
  Crown,
  Users,
  MessageCircle,
  X,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  SpotlightCard,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/motion-primitives";
import { CHANNEL_CONFIG, cn, formatMoney } from "@/lib/format";

interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  channel: string;
  tags: string;
  notes: string;
  totalOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  totalSpentCents: number;
  riskScore: number;
  orders: Array<{ id: string; orderCode: string; status: string; totalCents: number }>;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [sym, setSym] = useState("৳");
  const [storeSlug, setStoreSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [segment, setSegment] = useState<"ALL" | "VIP" | "HIGH_RISK">("ALL");
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState<CustomerRecord | null>(null);
  const [editTags, setEditTags] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/customers?segment=${segment}`);
      const data = await res.json();
      if (data.customers) setCustomers(data.customers);
      if (data.workspace) {
        setSym(data.workspace.currencySymbol || "৳");
        setStoreSlug(data.workspace.slug || "");
      }
    } catch {
      toast.error("Failed to load CRM");
    } finally {
      setLoading(false);
    }
  }, [segment]);

  useEffect(() => {
    load();
  }, [load]);

  const openCustomer = (c: CustomerRecord) => {
    setSelected(c);
    setEditTags(c.tags);
    setEditNotes(c.notes);
  };

  const saveCustomer = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/customers/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags: editTags, notes: editNotes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setCustomers((prev) =>
        prev.map((c) => (c.id === selected.id ? { ...c, ...data.customer } : c))
      );
      setSelected((prev) => (prev ? { ...prev, ...data.customer } : null));
      toast.success("Customer profile saved!");
    } catch {
      toast.error("Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const openWhatsApp = (c: CustomerRecord) => {
    const cleanPhone = c.phone.replace(/[^\d]/g, "");
    const storeUrl = `${window.location.origin}/s/${storeSlug}`;
    const msg =
      c.riskScore >= 50
        ? `Hi ${c.name}, quick verification for your upcoming COD delivery — please reply YES to confirm availability!`
        : `Hi ${c.name}! As one of our VIP shoppers, here is early access to our newest drop: ${storeUrl}`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.tags.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Customer CRM & COD Risk Shield
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            Identify your highest-LTV VIP champions and automatically catch high-return COD buyers before dispatch.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-surface/80 p-1">
          {(
            [
              { id: "ALL", label: "All Buyers", icon: Users },
              { id: "VIP", label: "VIP (3+ Orders)", icon: Crown },
              { id: "HIGH_RISK", label: "COD Risk Shield", icon: ShieldAlert },
            ] as const
          ).map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setSegment(s.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                  segment === s.id ? "text-white" : "text-muted hover:text-ink"
                )}
              >
                {segment === s.id && (
                  <motion.span
                    layoutId="crmSegPill"
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="absolute inset-0 z-0 rounded-lg bg-gradient-to-r from-[#9333EA] to-[#BE123C]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, phone, or tag..."
          className="w-full rounded-xl border border-white/10 bg-surface/75 py-2.5 pl-10 pr-4 text-xs text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex py-20 justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-jade" />
        </div>
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const isHighRisk = c.riskScore >= 50;
            const isVip = c.totalOrders >= 3;
            const tags = c.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <StaggerItem key={c.id}>
                <SpotlightCard
                  onClick={() => openCustomer(c)}
                  glowColor={isHighRisk ? "rgba(255,107,74,0.22)" : "rgba(20,241,201,0.18)"}
                  className="cursor-pointer p-5 space-y-4 h-full flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-bold",
                            isHighRisk
                              ? "bg-coral/20 text-coral border border-coral/35"
                              : "bg-jade/15 text-jade border border-jade/30"
                          )}
                        >
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-base font-bold text-ink">
                              {c.name}
                            </span>
                            {isVip && <Crown className="h-3.5 w-3.5 text-amberlux" />}
                          </div>
                          <div className="font-mono text-[11px] text-muted">{c.phone}</div>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[10px] font-bold",
                          CHANNEL_CONFIG[c.channel]?.badge
                        )}
                      >
                        {c.channel}
                      </span>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-canvas/65 p-2.5 text-center">
                      <div>
                        <div className="font-mono text-sm font-bold text-jade">
                          {formatMoney(c.totalSpentCents, sym)}
                        </div>
                        <div className="text-[10px] text-muted">LTV Spend</div>
                      </div>
                      <div>
                        <div className="font-mono text-sm font-bold text-ink">{c.totalOrders}</div>
                        <div className="text-[10px] text-muted">Orders</div>
                      </div>
                      <div>
                        <div
                          className={cn(
                            "font-mono text-sm font-bold",
                            isHighRisk ? "text-coral" : "text-emerald-400"
                          )}
                        >
                          {c.riskScore}/100
                        </div>
                        <div className="text-[10px] text-muted">COD Risk</div>
                      </div>
                    </div>

                    {/* Risk Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted">COD Delivery Trust</span>
                        <span className={isHighRisk ? "text-coral font-bold" : "text-jade font-bold"}>
                          {c.deliveredOrders} delivered · {c.returnedOrders} returned
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface-elevated">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${c.riskScore}%`,
                            backgroundColor: isHighRisk ? "#FF6B4A" : "#14F1C9",
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-white/10 bg-surface-elevated/80 px-2 py-0.5 text-[10px] text-muted"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openWhatsApp(c);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-jade/30 bg-jade/10 py-2 text-xs font-bold text-jade hover:bg-jade/20 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{isHighRisk ? "Verify COD on WhatsApp" : "Send VIP Offer on WhatsApp"}</span>
                  </button>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Customer Detail Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-jade/25 p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">{selected.name}</h2>
                  <p className="font-mono text-xs text-muted">{selected.phone}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-muted hover:text-ink">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="text-xs text-muted">
                <div className="font-semibold text-ink">Primary Address</div>
                <div className="mt-0.5">
                  {selected.address} {selected.city}
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-muted">CRM Tags (comma separated)</label>
                  <input
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-ink"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted">Merchant Notes</label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 p-3 text-ink"
                  />
                </div>
                <MagneticButton size="sm" onClick={saveCustomer} disabled={saving} className="w-full">
                  <CheckCircle2 className="h-4 w-4" /> Save CRM Notes
                </MagneticButton>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Recent Order History
                </div>
                {selected.orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/60 px-3 py-2 text-xs"
                  >
                    <span className="font-mono font-bold text-jade">{o.orderCode}</span>
                    <span className="text-muted">{o.status}</span>
                    <span className="font-mono font-bold text-ink">
                      {formatMoney(o.totalCents, sym)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
