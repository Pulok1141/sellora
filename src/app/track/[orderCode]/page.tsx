"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  Box,
  MessageCircle,
  Sparkles,
  Store,
  Loader2,
} from "lucide-react";
import { AuroraBackdrop, SpotlightCard } from "@/components/ui/motion-primitives";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn, formatMoney } from "@/lib/format";

const STEPS = [
  { key: "PENDING", label: "Received", icon: Clock },
  { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle2 },
  { key: "PACKED", label: "Packed", icon: Box },
  { key: "SHIPPED", label: "In Transit", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: PackageCheck },
];

export default function PublicTrackPage() {
  const params = useParams<{ orderCode: string }>();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    order: {
      orderCode: string;
      customerName: string;
      shippingAddress: string;
      status: string;
      paymentMethod: string;
      paymentStatus: string;
      totalCents: number;
      shippingCents: number;
      courierName: string;
      trackingNumber: string;
      createdAt: string;
      items: Array<{
        id: string;
        productName: string;
        variant: string;
        quantity: number;
        lineTotalCents: number;
      }>;
      events: Array<{
        id: string;
        status: string;
        title: string;
        description: string;
        createdAt: string;
      }>;
    };
    store: {
      name: string;
      slug: string;
      tagline: string;
      currencySymbol: string;
      whatsappPhone: string;
    };
  } | null>(null);

  useEffect(() => {
    fetch(`/api/public/track/${params.orderCode}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [params.orderCode]);

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center">
        <AuroraBackdrop />
        <Loader2 className="h-8 w-8 animate-spin text-jade" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <AuroraBackdrop />
        <h1 className="font-display text-2xl font-bold text-ink">Tracking Code Not Found</h1>
        <p className="mt-2 text-sm text-muted">
          Please double-check your order code or contact the store directly.
        </p>
        <Link href="/" className="mt-5 text-xs font-bold text-jade hover:underline">
          Explore Mahmudul Hasan Pulok OS
        </Link>
      </div>
    );
  }

  const { order, store } = data;
  const sym = store.currencySymbol || "৳";
  const currentStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.status)
  );
  const progressPct =
    order.status === "RETURNED" || order.status === "CANCELLED"
      ? 100
      : (currentStepIdx / (STEPS.length - 1)) * 100;

  return (
    <div className="relative min-h-screen px-4 py-10 sm:py-14">
      <AuroraBackdrop />

      <div className="mx-auto max-w-2xl space-y-6">
        {/* Store Header with Top-Left Animated Logo */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <BrandLogo compact />
            </Link>
            <div>
              <div className="font-display text-xl font-bold text-ink">{store.name}</div>
              <div className="text-xs text-muted">{store.tagline}</div>
            </div>
          </div>
          <Link
            href={`/s/${store.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl glass-panel px-3.5 py-2 text-xs font-bold text-jade hover:border-jade/50"
          >
            <Store className="h-3.5 w-3.5" /> Shop Storefront
          </Link>
        </div>

        {/* Main Animated Tracker Card */}
        <SpotlightCard hoverLift={false} className="border-jade/30 p-6 sm:p-8 space-y-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                Live Parcel Tracking
              </span>
              <h1 className="mt-1 font-mono text-3xl font-bold text-jade">{order.orderCode}</h1>
              <p className="mt-1 text-xs text-muted">
                For <strong className="text-ink">{order.customerName}</strong> ·{" "}
                {order.shippingAddress}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full border border-jade/35 bg-jade/15 px-3 py-1 font-mono text-xs font-bold text-jade">
                {order.status}
              </span>
              <div className="mt-2 text-[11px] text-muted">
                {order.courierName}
                {order.trackingNumber ? ` · ${order.trackingNumber}` : ""}
              </div>
            </div>
          </div>

          {/* Glowing Step Progress */}
          <div className="relative pt-2">
            <div className="absolute left-4 right-4 top-7 h-1 rounded-full bg-surface-elevated">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-jade via-cyan-400 to-amberlux shadow-jade-glow"
              />
            </div>

            <div className="relative grid grid-cols-5 gap-1 text-center">
              {STEPS.map((st, idx) => {
                const Icon = st.icon;
                const reached = idx <= currentStepIdx;
                return (
                  <div key={st.key} className="flex flex-col items-center gap-2">
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: idx * 0.08 }}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all",
                        reached
                          ? "border-transparent bg-gradient-to-br from-[#6D28D9] to-[#881337] text-white shadow-jade-glow"
                          : "border-white/15 bg-surface text-muted"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </motion.div>
                    <span
                      className={cn(
                        "text-[10px] font-bold sm:text-xs",
                        reached ? "text-ink" : "text-muted"
                      )}
                    >
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline Events */}
          <div className="space-y-3 pt-2">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
              Delivery Telemetry History
            </h2>
            <div className="space-y-3 border-l-2 border-jade/25 pl-4">
              {order.events.map((ev) => (
                <div key={ev.id} className="relative">
                  <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-jade ring-4 ring-canvas" />
                  <div className="text-xs font-bold text-ink">{ev.title}</div>
                  <div className="text-xs text-muted">{ev.description}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-muted">
                    {new Date(ev.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items Summary */}
          <div className="rounded-2xl border border-white/10 bg-canvas/65 p-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Items In Your Parcel
            </div>
            {order.items.map((it) => (
              <div key={it.id} className="flex items-center justify-between text-xs">
                <span className="text-ink font-medium">
                  {it.quantity}x {it.productName}{" "}
                  <span className="text-muted">({it.variant})</span>
                </span>
                <span className="font-mono font-bold text-ink">
                  {formatMoney(it.lineTotalCents, sym)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-sm font-bold">
              <span className="text-muted">
                Total ({order.paymentMethod} · {order.paymentStatus})
              </span>
              <span className="font-mono text-jade">{formatMoney(order.totalCents, sym)}</span>
            </div>
          </div>

          {/* Support CTA */}
          <a
            href={`https://wa.me/${store.whatsappPhone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
              `Hi ${store.name}, I have a question regarding order ${order.orderCode}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl btn-aurora py-3 text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat With {store.name} Support on WhatsApp</span>
          </a>
        </SpotlightCard>

        {/* Built-in Viral SaaS Growth Footer */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-surface/70 px-4 py-2 text-xs text-muted hover:border-jade/40 hover:text-jade transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-jade" />
            <span>
              Tracked & Powered by <strong className="text-ink">Mahmudul Hasan Pulok OS</strong> — Launch your store free →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
