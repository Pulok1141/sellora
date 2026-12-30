"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  TrendingUp,
  ShoppingBag,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
  BrainCircuit,
  Package,
  Activity,
  Zap,
  Loader2,
  Cloud,
  Store,
  Wallet,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import {
  SpotlightCard,
  AnimatedNumber,
  StaggerContainer,
  StaggerItem,
  MagneticButton,
} from "@/components/ui/motion-primitives";
import { LiveCommerceTicker } from "@/components/ui/live-ticker";
import { useTheme } from "@/components/providers";
import { CHANNEL_CONFIG, STATUS_CONFIG, cn, formatMoney } from "@/lib/format";

interface DashboardData {
  ownerName?: string;
  workspace: { name: string; slug: string; currencySymbol: string; plan: string; monthlyOrderLimit: number };
  kpis: {
    grossRevenueCents: number;
    netProfitCents: number;
    adSpendCents: number;
    roas: number;
    totalOrders: number;
    activeOrdersCount: number;
    deliverySuccessRate: number;
    repeatRate: number;
    highRiskCustomersCount: number;
    averageOrderValueCents: number;
    lowStockCount: number;
  };
  chartSeries: Array<{ label: string; revenue: number; profit: number; orders: number }>;
  channels: Array<{ channel: string; orders: number; revenueCents: number }>;
  statusCounts: Record<string, number>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    sku: string;
    stock: number;
    lowStockThreshold: number;
    accentHex: string;
  }>;
  recentOrders: Array<{
    id: string;
    orderCode: string;
    customerName: string;
    channel: string;
    status: string;
    totalCents: number;
    profitCents: number;
    createdAt: string;
  }>;
  recentEvents: Array<{
    id: string;
    status: string;
    title: string;
    description: string;
    createdAt: string;
    order: { orderCode: string; customerName: string; channel: string };
  }>;
}

export default function DashboardPage() {
  const { theme } = useTheme();
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [restockingId, setRestockingId] = useState<string | null>(null);

  const loadData = useCallback(async (days: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?range=${days}`);
      if (!res.ok) throw new Error("Failed to load telemetry");
      setData(await res.json());
    } catch {
      toast.error("Could not refresh dashboard metrics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(range);
  }, [range, loadData]);

  const quickRestock = async (productId: string, name: string) => {
    setRestockingId(productId);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockDelta: 15 }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Added +15 units to ${name}`);
      loadData(range);
    } catch {
      toast.error("Restock failed");
    } finally {
      setRestockingId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-jade">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="font-mono text-xs uppercase tracking-widest text-muted">
            Loading Live Commerce Telemetry...
          </span>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const sym = data.workspace.currencySymbol;
  const k = data.kpis;
  const maxChannelRev = Math.max(1, ...data.channels.map((c) => c.revenueCents));

  return (
    <div className="space-y-6">
      {/* Executive Banner — Luminous Sky-Blue Light Mode & Royal Dark Mode */}
      <SpotlightCard
        hoverLift={false}
        className="border-jade/25 bg-brand-banner p-5 sm:p-6"
        glowColor={theme === "dark" ? "rgba(183, 132, 247, 0.18)" : "rgba(14, 165, 233, 0.18)"}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-jade/25 bg-surface/80 px-3 py-1">
              <span className="inline-flex h-2 w-2 rounded-full bg-jade animate-pulse" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                Live Operations Pulse · Personal Edition
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl tracking-tight">
              {data.workspace.name}{" "}
              <span className="text-gradient-aurora">Command Center</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/dashboard/cloud"
                className="inline-flex items-center gap-1.5 rounded-full border border-jade/20 bg-surface/80 px-3 py-1 text-[11px] font-semibold text-ink hover:border-jade/60 transition-colors"
              >
                <Cloud className="h-3 w-3 text-jade" /> Free Cloud Vault (25 GB)
              </Link>
              <Link
                href="/dashboard/settings"
                className="inline-flex items-center gap-1.5 rounded-full border border-coral/25 bg-surface/80 px-3 py-1 text-[11px] font-semibold text-ink hover:border-coral/60 transition-colors"
              >
                <Wallet className="h-3 w-3 text-coral" /> 8 Payment Gateways Active
              </Link>
              <Link
                href={`/s/${data.workspace.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-surface/80 px-3 py-1 text-[11px] font-semibold text-ink hover:border-jade/50 transition-colors"
              >
                <Store className="h-3 w-3 text-jade" /> Live Boutique
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Animated Range Pills */}
            <div className="inline-flex rounded-xl border border-jade/20 bg-surface/80 p-1">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setRange(d)}
                  className={cn(
                    "relative rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors",
                    range === d ? "text-white" : "text-muted hover:text-ink"
                  )}
                >
                  {range === d && (
                    <motion.span
                      layoutId="dashRangePill"
                      transition={{ type: "spring", stiffness: 420, damping: 30 }}
                      className="absolute inset-0 z-0 rounded-lg bg-brand-gradient shadow-jade-glow"
                    />
                  )}
                  <span className="relative z-10">{d}D</span>
                </button>
              ))}
            </div>

            <Link href="/dashboard/ai-copilot">
              <MagneticButton variant="coral" size="sm">
                <BrainCircuit className="h-4 w-4" />
                <span>AI Executive Audit</span>
              </MagneticButton>
            </Link>
          </div>
        </div>
      </SpotlightCard>

      {/* Running Live Operations Telemetry Ticker */}
      <LiveCommerceTicker
        items={[
          { label: "Database", value: "CONNECTED · LIVE", tone: "purple" },
          { label: "Cloud Vault", value: "25 GB FREE ACTIVE", tone: "white" },
          { label: "30D Revenue", value: formatMoney(k.grossRevenueCents, sym), tone: "purple" },
          { label: "True Net Profit", value: formatMoney(k.netProfitCents, sym), tone: "white" },
          { label: "Ad ROAS", value: `${k.roas}x`, tone: "maroon" },
          { label: "COD Shield", value: `${k.deliverySuccessRate}% Delivered`, tone: "purple" },
          { label: "Payments", value: "bKash · Nagad · Rocket · Card · COD", tone: "maroon" },
          ...(data.recentOrders[0]
            ? [
                {
                  label: `Latest ${data.recentOrders[0].orderCode}`,
                  value: `${data.recentOrders[0].customerName} · ${formatMoney(
                    data.recentOrders[0].totalCents,
                    sym
                  )}`,
                  tone: "white" as const,
                },
              ]
            : []),
        ]}
      />

      {/* Top 4 Animated KPI Spotlight Cards */}
      <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <SpotlightCard
            glowColor={theme === "dark" ? "rgba(183, 132, 247, 0.16)" : "rgba(56, 189, 248, 0.25)"}
            className="p-5 bg-gradient-to-br from-[#E0F2FE]/90 via-[#F8FCFF] to-[#EFF6FF] dark:bg-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">True Net Profit</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-jade/15 font-mono text-base font-bold text-jade border border-jade/25">
                {sym}
              </div>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-ink">
              <AnimatedNumber value={Math.round(k.netProfitCents / 100)} prefix={sym} />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-jade font-semibold">After COGS + Ads</span>
              <span className="font-mono text-muted">ROAS {k.roas}x</span>
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard
            glowColor={theme === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(59, 130, 246, 0.22)"}
            className="p-5 bg-gradient-to-br from-[#DBEAFE]/90 via-[#F8FCFF] to-[#E0F2FE]/80 dark:bg-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">Gross Revenue</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-jade/12 text-jade border border-jade/25">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-ink">
              <AnimatedNumber value={Math.round(k.grossRevenueCents / 100)} prefix={sym} />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-ink font-semibold">{k.totalOrders} orders ({range}D)</span>
              <span className="font-mono text-muted">AOV {formatMoney(k.averageOrderValueCents, sym)}</span>
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard
            glowColor={theme === "dark" ? "rgba(183, 132, 247, 0.14)" : "rgba(6, 182, 212, 0.22)"}
            className="p-5 bg-gradient-to-br from-[#CFFAFE]/80 via-[#F8FDFF] to-[#E0F2FE]/85 dark:bg-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">Active Fulfillment</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-jade/15 text-jade border border-jade/25">
                <ShoppingBag className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-ink">
              <AnimatedNumber value={k.activeOrdersCount} />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-jade font-semibold">
                {data.statusCounts.PENDING || 0} pending review
              </span>
              <Link href="/dashboard/orders" className="text-muted hover:text-ink flex items-center gap-0.5">
                Pipeline <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard
            glowColor={theme === "dark" ? "rgba(155, 28, 58, 0.18)" : "rgba(99, 102, 241, 0.22)"}
            className="p-5 bg-gradient-to-br from-[#E0E7FF]/80 via-[#F8FAFF] to-[#DBEAFE]/90 dark:bg-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">Delivery & COD Shield</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/20 text-coral-400 border border-coral/30">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-ink">
              <AnimatedNumber value={k.deliverySuccessRate} suffix="%" />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-jade font-semibold">{k.repeatRate}% repeat buyers</span>
              <span className="font-mono text-coral-400">{k.highRiskCustomersCount} COD watch</span>
            </div>
          </SpotlightCard>
        </StaggerItem>
      </StaggerContainer>

      {/* Main Chart + Channel Dominance */}
      <div className="grid gap-5 lg:grid-cols-12">
        <SpotlightCard hoverLift={false} className="lg:col-span-8 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Revenue vs. True Net Profit Trajectory
              </h2>
              <p className="text-xs text-muted">
                Real-time cashflow curve accounting for COGS, returns, and operating expenses
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2.5 w-2.5 rounded-full bg-jade" /> Revenue
              </span>
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2.5 w-2.5 rounded-full bg-coral" /> Net Profit
              </span>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.chartSeries} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme === "dark" ? "#B784F7" : "#0284C7"} stopOpacity={0.34} />
                    <stop offset="100%" stopColor={theme === "dark" ? "#B784F7" : "#0284C7"} stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme === "dark" ? "#D1496B" : "#2563EB"} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={theme === "dark" ? "#D1496B" : "#2563EB"} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === "dark" ? "rgba(183,132,247,0.12)" : "rgba(14,165,233,0.16)"}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: theme === "dark" ? "#AEA2C0" : "#3D587A", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: theme === "dark" ? "#AEA2C0" : "#3D587A", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${sym}${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor:
                      theme === "dark" ? "rgba(18, 14, 24, 0.96)" : "rgba(255, 255, 255, 0.98)",
                    border:
                      theme === "dark"
                        ? "1px solid rgba(183, 132, 247, 0.3)"
                        : "1px solid rgba(14, 165, 233, 0.28)",
                    borderRadius: "14px",
                    fontSize: "12px",
                    color: theme === "dark" ? "#FCFAFF" : "#0C1B33",
                    boxShadow: "0 12px 30px -10px rgba(14, 116, 200, 0.2)",
                  }}
                  formatter={(value: number, name: string) => [
                    `${sym}${value}`,
                    name === "revenue" ? "Gross Revenue" : "Net Profit",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={theme === "dark" ? "#B784F7" : "#0284C7"}
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  stroke={theme === "dark" ? "#D1496B" : "#2563EB"}
                  strokeWidth={2.5}
                  fill="url(#profGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        {/* Channel Breakdown + Pipeline Snapshot */}
        <SpotlightCard hoverLift={false} className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-ink">
                Channel Revenue Mix
              </h2>
              <Sparkles className="h-4 w-4 text-amberlux" />
            </div>

            <div className="space-y-3.5">
              {data.channels.map((ch) => {
                const meta = CHANNEL_CONFIG[ch.channel] || {
                  label: ch.channel,
                  hex: "#14F1C9",
                };
                const pct = Math.round((ch.revenueCents / maxChannelRev) * 100);
                return (
                  <div key={ch.channel} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{meta.label}</span>
                      <span className="font-mono text-muted">
                        {ch.orders} ord ·{" "}
                        <strong className="text-ink">{formatMoney(ch.revenueCents, sym)}</strong>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: meta.hex }}
                      />
                    </div>
                  </div>
                );
              })}
              {data.channels.length === 0 && (
                <p className="text-xs text-muted py-4">No orders in selected period yet.</p>
              )}
            </div>
          </div>

          {/* Pipeline Mini Strip */}
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2.5">
              Fulfillment Pipeline
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "RETURNED"] as const).map(
                (st) => {
                  const meta = STATUS_CONFIG[st];
                  return (
                    <div
                      key={st}
                      className={cn(
                        "rounded-xl border px-2.5 py-2 text-center",
                        meta.bg,
                        meta.border
                      )}
                    >
                      <div className={cn("font-mono text-base font-bold", meta.color)}>
                        {data.statusCounts[st] || 0}
                      </div>
                      <div className="text-[10px] text-muted truncate">{meta.label}</div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Bottom Row: Recent Orders + Low Stock Restock + Activity Feed */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Recent Orders */}
        <SpotlightCard hoverLift={false} className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-ink">Latest Orders</h2>
            <Link
              href="/dashboard/orders"
              className="text-xs font-semibold text-jade hover:underline flex items-center gap-1"
            >
              View Pipeline <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.recentOrders.map((ord) => {
              const st = STATUS_CONFIG[ord.status] || STATUS_CONFIG.PENDING;
              return (
                <Link
                  key={ord.id}
                  href={`/dashboard/orders?open=${ord.id}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/55 p-3 hover:border-jade/35 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-jade">{ord.orderCode}</span>
                      <span className="truncate text-xs font-semibold text-ink">
                        {ord.customerName}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">
                      {CHANNEL_CONFIG[ord.channel]?.label || ord.channel}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-ink">
                      {formatMoney(ord.totalCents, sym)}
                    </div>
                    <span
                      className={cn(
                        "mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        st.bg,
                        st.border,
                        st.color
                      )}
                    >
                      {st.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Low Stock Alert & 1-Click Restock */}
        <SpotlightCard hoverLift={false} className="lg:col-span-4 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-coral" />
              <h2 className="font-display text-base font-bold text-ink">Low-Stock Radar</h2>
            </div>
            <Link href="/dashboard/products" className="text-xs font-semibold text-jade hover:underline">
              Catalog
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-coral/25 bg-coral/5 p-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15"
                    style={{ backgroundColor: `${p.accentHex}22`, color: p.accentHex }}
                  >
                    <Package className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-ink">{p.name}</div>
                    <div className="font-mono text-[10px] text-coral">
                      Only {p.stock} left (min {p.lowStockThreshold})
                    </div>
                  </div>
                </div>
                <button
                  disabled={restockingId === p.id}
                  onClick={() => quickRestock(p.id, p.name)}
                  className="shrink-0 rounded-lg border border-jade/35 bg-jade/15 px-2.5 py-1.5 text-[11px] font-bold text-jade hover:bg-jade/25 transition-colors disabled:opacity-50"
                >
                  {restockingId === p.id ? "..." : "+15 Stock"}
                </button>
              </div>
            ))}
            {data.lowStockProducts.length === 0 && (
              <div className="rounded-xl border border-jade/25 bg-jade/5 p-5 text-center text-xs text-jade">
                All SKUs are cleanly stocked above safety thresholds!
              </div>
            )}
          </div>
        </SpotlightCard>

        {/* Live Activity Feed */}
        <SpotlightCard hoverLift={false} className="lg:col-span-3 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-orchid" />
            <h2 className="font-display text-base font-bold text-ink">Live Pulse</h2>
          </div>
          <div className="space-y-3">
            {data.recentEvents.slice(0, 5).map((ev) => (
              <div key={ev.id} className="flex items-start gap-2.5 text-xs">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-jade shadow-jade-glow" />
                <div className="min-w-0">
                  <div className="font-semibold text-ink truncate">
                    {ev.title}{" "}
                    <span className="font-mono text-[10px] text-jade">{ev.order.orderCode}</span>
                  </div>
                  <div className="text-[11px] text-muted line-clamp-1">{ev.description}</div>
                </div>
              </div>
            ))}
          </div>

          <Link href="/dashboard/ai-parser" className="mt-5 block">
            <div className="flex items-center justify-center gap-2 rounded-xl border border-jade/30 bg-jade/10 py-2.5 text-xs font-bold text-jade hover:bg-jade/20 transition-colors">
              <Zap className="h-3.5 w-3.5" />
              <span>Parse New DM Order</span>
            </div>
          </Link>
        </SpotlightCard>
      </div>
    </div>
  );
}
