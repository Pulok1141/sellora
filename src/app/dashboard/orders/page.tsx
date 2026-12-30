"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  FileText,
  ExternalLink,
  Copy,
  ShieldAlert,
  Truck,
  X,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { SpotlightCard, MagneticButton } from "@/components/ui/motion-primitives";
import {
  CHANNEL_CONFIG,
  ORDER_STATUSES,
  STATUS_CONFIG,
  cn,
  formatMoney,
} from "@/lib/format";

interface OrderItem {
  id: string;
  productName: string;
  variant: string;
  sku: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  channel: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  profitCents: number;
  courierName: string;
  trackingNumber: string;
  notes: string;
  createdAt: string;
  items: OrderItem[];
  customer?: { riskScore: number; totalOrders: number; returnedOrders: number; tags: string } | null;
  events: Array<{ id: string; status: string; title: string; description: string; createdAt: string }>;
}

interface ProductOption {
  id: string;
  name: string;
  variant: string;
  sku: string;
  priceCents: number;
  costCents: number;
  stock: number;
}

const KANBAN_COLS = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"] as const;

const NEXT_STATUS: Record<string, string | null> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PACKED",
  PACKED: "SHIPPED",
  SHIPPED: "DELIVERED",
  DELIVERED: null,
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [sym, setSym] = useState("৳");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("ALL");

  // Slide-over inspector
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [editCourier, setEditCourier] = useState("");
  const [editTracking, setEditTracking] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  // Manual Order Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [mName, setMName] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mAddr, setMAddr] = useState("");
  const [mChannel, setMChannel] = useState("WHATSAPP");
  const [mPayment, setMPayment] = useState("COD");
  const [mProdId, setMProdId] = useState("");
  const [mQty, setMQty] = useState(1);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const [ordRes, prodRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products"),
      ]);
      const ordData = await ordRes.json();
      const prodData = await prodRes.json();
      if (ordData.orders) setOrders(ordData.orders);
      if (ordData.workspace) setSym(ordData.workspace.currencySymbol || "৳");
      if (prodData.products) {
        setProducts(prodData.products);
        if (prodData.products[0] && !mProdId) setMProdId(prodData.products[0].id);
      }
    } catch {
      toast.error("Could not load orders");
    } finally {
      setLoading(false);
    }
  }, [mProdId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openInspector = (order: OrderRecord) => {
    setSelected(order);
    setEditCourier(order.courierName);
    setEditTracking(order.trackingNumber);
    setEditNotes(order.notes);
  };

  const patchOrder = async (
    orderId: string,
    payload: Record<string, unknown>,
    successMsg?: string
  ) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      if (selected?.id === orderId) setSelected(data.order);
      toast.success(successMsg || "Order updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Delete this order and restore inventory stock?")) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSelected(null);
      toast.success("Order deleted & stock restored");
    } catch {
      toast.error("Delete failed");
    }
  };

  const createManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === mProdId);
    if (!prod) return toast.error("Select a product first");
    setUpdating(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: mName,
          customerPhone: mPhone,
          shippingAddress: mAddr,
          channel: mChannel,
          paymentMethod: mPayment,
          paymentStatus: mPayment !== "COD" ? "PAID" : "UNPAID",
          items: [
            {
              productId: prod.id,
              productName: prod.name,
              variant: prod.variant,
              sku: prod.sku,
              quantity: mQty,
              unitPriceCents: prod.priceCents,
              unitCostCents: prod.costCents,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOrders((prev) => [data.order, ...prev]);
      setCreateOpen(false);
      setMName("");
      setMPhone("");
      setMAddr("");
      setMQty(1);
      toast.success(`Created order ${data.order.orderCode}!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setUpdating(false);
    }
  };

  const filtered = orders.filter((o) => {
    const matchChan = channelFilter === "ALL" || o.channel === channelFilter;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      o.orderCode.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q) ||
      o.shippingAddress.toLowerCase().includes(q);
    return matchChan && matchQ;
  });

  const copyTrackingUpdate = (o: OrderRecord) => {
    const trackUrl = `${window.location.origin}/track/${o.orderCode}`;
    const msg = `Hi ${o.customerName}! Your order ${o.orderCode} is currently ${o.status}. Track your parcel live here: ${trackUrl}`;
    navigator.clipboard.writeText(msg);
    toast.success("WhatsApp status message + tracking link copied!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Orders Fulfillment Pipeline
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            Real-time Kanban & table operations with atomic inventory sync, COD risk alerts, and 1-click tracking links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-white/10 bg-surface/80 p-1">
            {(
              [
                { id: "kanban", label: "Kanban", icon: LayoutGrid },
                { id: "table", label: "Table", icon: List },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  onClick={() => setView(v.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                    view === v.id ? "text-white" : "text-muted hover:text-ink"
                  )}
                >
                  {view === v.id && (
                    <motion.span
                      layoutId="orderViewPill"
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      className="absolute inset-0 z-0 rounded-lg bg-gradient-to-r from-[#6B21A8] to-[#881337]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{v.label}</span>
                </button>
              );
            })}
          </div>

          <MagneticButton size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>New Order</span>
          </MagneticButton>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, customer, phone..."
            className="w-full rounded-xl border border-white/10 bg-surface/75 py-2.5 pl-10 pr-4 text-xs text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "WHATSAPP", "INSTAGRAM", "MESSENGER", "TIKTOK", "STOREFRONT"].map((ch) => (
            <button
              key={ch}
              onClick={() => setChannelFilter(ch)}
              className={cn(
                "rounded-xl border px-3 py-2 text-[11px] font-bold transition-all",
                channelFilter === ch
                  ? "border-jade/50 bg-jade/15 text-jade"
                  : "border-white/10 bg-surface/60 text-muted hover:text-ink"
              )}
            >
              {ch === "ALL" ? "All Channels" : CHANNEL_CONFIG[ch]?.label || ch}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex py-20 justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-jade" />
        </div>
      ) : view === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 xl:grid xl:grid-cols-5 xl:overflow-visible">
          {KANBAN_COLS.map((status) => {
            const meta = STATUS_CONFIG[status];
            const colOrders = filtered.filter((o) => o.status === status);
            const nextSt = NEXT_STATUS[status];

            return (
              <div
                key={status}
                className="flex w-[290px] shrink-0 snap-start flex-col rounded-2xl border border-white/10 bg-surface/45 p-3 min-h-[460px] xl:w-auto xl:shrink"
              >
                <div className="flex items-center justify-between px-1 pb-3 mb-2 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} />
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                      {meta.label}
                    </span>
                  </div>
                  <span className="rounded-full bg-canvas/80 px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colOrders.map((ord) => {
                    const highRisk = (ord.customer?.riskScore ?? 0) >= 50;
                    return (
                      <motion.div
                        layout
                        key={ord.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => openInspector(ord)}
                        className="cursor-pointer rounded-xl border border-white/10 bg-canvas/80 p-3 hover:border-jade/40 transition-all space-y-2"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-xs font-bold text-jade">
                            {ord.orderCode}
                          </span>
                          <span
                            className={cn(
                              "rounded-md border px-1.5 py-0.5 text-[9px] font-bold",
                              CHANNEL_CONFIG[ord.channel]?.badge || "border-white/10 text-muted"
                            )}
                          >
                            {ord.channel}
                          </span>
                        </div>

                        <div>
                          <div className="text-xs font-bold text-ink truncate">
                            {ord.customerName}
                          </div>
                          <div className="text-[11px] text-muted truncate">
                            {ord.items.map((i) => `${i.quantity}x ${i.productName}`).join(", ")}
                          </div>
                        </div>

                        {highRisk && (
                          <div className="flex items-center gap-1 rounded-lg border border-coral/35 bg-coral/15 px-2 py-1 text-[10px] font-bold text-coral">
                            <ShieldAlert className="h-3 w-3 shrink-0" />
                            <span>COD Risk {ord.customer?.riskScore}/100</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between border-t border-white/10 pt-2">
                          <span className="font-mono text-xs font-bold text-ink">
                            {formatMoney(ord.totalCents, sym)}
                          </span>
                          {nextSt && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                patchOrder(
                                  ord.id,
                                  { status: nextSt },
                                  `${ord.orderCode} → ${nextSt}`
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-jade/15 px-2 py-1 text-[10px] font-bold text-jade hover:bg-jade/25"
                            >
                              <span>{STATUS_CONFIG[nextSt].label}</span>
                              <ArrowRight className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <SpotlightCard hoverLift={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-surface-elevated/70 font-mono text-[10px] uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Channel</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Profit</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((ord) => {
                  const st = STATUS_CONFIG[ord.status] || STATUS_CONFIG.PENDING;
                  return (
                    <tr
                      key={ord.id}
                      onClick={() => openInspector(ord)}
                      className="cursor-pointer hover:bg-jade/5 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-jade">{ord.orderCode}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-ink">{ord.customerName}</div>
                        <div className="text-[10px] text-muted">{ord.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-md border px-2 py-0.5 text-[10px] font-bold",
                            CHANNEL_CONFIG[ord.channel]?.badge
                          )}
                        >
                          {CHANNEL_CONFIG[ord.channel]?.label || ord.channel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[10px] font-bold",
                            st.bg,
                            st.border,
                            st.color
                          )}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-muted">
                        {ord.paymentMethod} · {ord.paymentStatus}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-ink">
                        {formatMoney(ord.totalCents, sym)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-jade">
                        {formatMoney(ord.profitCents, sym)}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/invoice/${ord.orderCode}`}
                            target="_blank"
                            title="Invoice"
                            className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-jade"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            onClick={() => copyTrackingUpdate(ord)}
                            title="Copy Tracking Message"
                            className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-jade"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SpotlightCard>
      )}

      {/* Slide-Over Order Inspector Drawer */}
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
              className="glass-strong flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-jade/25 p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-jade">
                    {selected.orderCode}
                  </span>
                  <h2 className="font-display text-xl font-bold text-ink">
                    {selected.customerName}
                  </h2>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-xl p-2 text-muted hover:bg-white/10 hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {(selected.customer?.riskScore ?? 0) >= 50 && (
                <div className="flex items-center gap-3 rounded-xl border border-coral/40 bg-coral/15 p-3.5 text-xs text-coral">
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                  <div>
                    <div className="font-bold">
                      High COD Return Risk ({selected.customer?.riskScore}/100)
                    </div>
                    <div>
                      Verify phone & address via WhatsApp before packing to avoid return courier loss.
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                <Link href={`/invoice/${selected.orderCode}`} target="_blank" className="flex-1">
                  <MagneticButton size="sm" className="w-full">
                    <FileText className="h-3.5 w-3.5" /> Branded Invoice
                  </MagneticButton>
                </Link>
                <Link
                  href={`/track/${selected.orderCode}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-xl glass-panel px-3.5 py-2 text-xs font-bold text-jade hover:border-jade/50"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Live Tracker
                </Link>
                <button
                  onClick={() => copyTrackingUpdate(selected)}
                  className="inline-flex items-center gap-1.5 rounded-xl glass-panel px-3.5 py-2 text-xs font-bold text-ink hover:border-jade/50"
                >
                  <Copy className="h-3.5 w-3.5" /> WhatsApp Msg
                </button>
              </div>

              {/* Status Picker */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Order Status
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      disabled={updating}
                      onClick={() => patchOrder(selected.id, { status: st }, `Moved to ${st}`)}
                      className={cn(
                        "rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all",
                        selected.status === st
                          ? "border-transparent bg-gradient-to-r from-[#6D28D9] to-[#881337] text-white"
                          : "border-white/10 bg-canvas/70 text-muted hover:text-ink"
                      )}
                    >
                      {STATUS_CONFIG[st].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Courier & Tracking */}
              <div className="rounded-2xl border border-white/10 bg-canvas/65 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-ink">
                  <Truck className="h-4 w-4 text-jade" />
                  <span>Shipping & Courier Details</span>
                </div>
                <div className="text-xs text-muted">
                  <div>{selected.customerPhone}</div>
                  <div className="mt-0.5 text-ink">{selected.shippingAddress}</div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    value={editCourier}
                    onChange={(e) => setEditCourier(e.target.value)}
                    placeholder="Courier Name"
                    className="rounded-xl border border-white/10 bg-surface px-3 py-2 text-xs text-ink"
                  />
                  <input
                    value={editTracking}
                    onChange={(e) => setEditTracking(e.target.value)}
                    placeholder="Tracking Number"
                    className="rounded-xl border border-white/10 bg-surface px-3 py-2 font-mono text-xs text-ink"
                  />
                </div>
                <input
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Internal order notes..."
                  className="w-full rounded-xl border border-white/10 bg-surface px-3 py-2 text-xs text-ink"
                />
                <MagneticButton
                  size="sm"
                  variant="glass"
                  disabled={updating}
                  onClick={() =>
                    patchOrder(
                      selected.id,
                      {
                        courierName: editCourier,
                        trackingNumber: editTracking,
                        notes: editNotes,
                      },
                      "Shipping & notes saved"
                    )
                  }
                  className="w-full"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-jade" /> Save Courier Info
                </MagneticButton>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Order Line Items
                </div>
                {selected.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/60 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-ink">
                        {it.quantity}x {it.productName}
                      </div>
                      <div className="text-[10px] text-muted">{it.variant}</div>
                    </div>
                    <span className="font-mono font-bold text-jade">
                      {formatMoney(it.lineTotalCents, sym)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 text-sm font-bold">
                  <span className="text-muted">Total ({selected.paymentMethod})</span>
                  <span className="font-mono text-ink">
                    {formatMoney(selected.totalCents, sym)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Estimated Net Profit</span>
                  <span className="font-mono font-bold text-jade">
                    +{formatMoney(selected.profitCents, sym)}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <button
                  onClick={() => deleteOrder(selected.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete Order & Restore Stock
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual Order Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCreateOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={createManualOrder}
              className="glass-strong w-full max-w-md rounded-2xl border border-jade/30 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-ink">Create Manual Order</h3>
                <button type="button" onClick={() => setCreateOpen(false)} className="text-muted">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <input
                  required
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  placeholder="Customer full name"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                />
                <input
                  required
                  value={mPhone}
                  onChange={(e) => setMPhone(e.target.value)}
                  placeholder="Phone number (+1 555...)"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                />
                <input
                  required
                  value={mAddr}
                  onChange={(e) => setMAddr(e.target.value)}
                  placeholder="Full shipping address"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={mChannel}
                    onChange={(e) => setMChannel(e.target.value)}
                    className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
                  >
                    <option value="WHATSAPP" className="bg-surface">WhatsApp</option>
                    <option value="INSTAGRAM" className="bg-surface">Instagram DM</option>
                    <option value="MESSENGER" className="bg-surface">Messenger</option>
                    <option value="TIKTOK" className="bg-surface">TikTok</option>
                  </select>
                  <select
                    value={mPayment}
                    onChange={(e) => setMPayment(e.target.value)}
                    className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
                  >
                    <option value="COD" className="bg-surface">Cash on Delivery</option>
                    <option value="BKASH" className="bg-surface">bKash</option>
                    <option value="NAGAD" className="bg-surface">Nagad</option>
                    <option value="ROCKET" className="bg-surface">Rocket (DBBL)</option>
                    <option value="UPAY" className="bg-surface">Upay</option>
                    <option value="CARD" className="bg-surface">Visa / Mastercard</option>
                    <option value="BANK_TRANSFER" className="bg-surface">Bank / SSLCommerz</option>
                    <option value="STRIPE_PAYPAL" className="bg-surface">Stripe / PayPal</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <select
                    value={mProdId}
                    onChange={(e) => setMProdId(e.target.value)}
                    className="col-span-2 rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id} className="bg-surface">
                        {p.name} ({formatMoney(p.priceCents, sym)})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={mQty}
                    onChange={(e) => setMQty(Math.max(1, Number(e.target.value) || 1))}
                    className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-center font-mono text-ink"
                  />
                </div>
              </div>

              <MagneticButton type="submit" disabled={updating} className="w-full">
                {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                <span>Confirm & Sync Inventory</span>
              </MagneticButton>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
