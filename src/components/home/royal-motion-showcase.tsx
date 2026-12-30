"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  CreditCard,
  Cloud,
  MessageSquareText,
  ShieldCheck,
  Truck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/motion-primitives";
import { useTheme } from "@/components/providers";
import { cn } from "@/lib/format";

const ORBIT_NODES = [
  {
    id: "ai",
    label: "Neural AI Core",
    stat: "6-in-1 Agent",
    desc: "Reads live orders, audits profit leaks, writes viral copy, and auto-restocks SKUs in 1 click.",
    icon: BrainCircuit,
    angle: 0,
    pill: "AI Profit Audit +৳42,800",
  },
  {
    id: "payments",
    label: "All Payments",
    stat: "8 Gateways",
    desc: "Instant bKash, Nagad, Rocket, Upay, Visa/Mastercard, Bank/SSLCommerz, Stripe/PayPal & COD.",
    icon: CreditCard,
    angle: 60,
    pill: "bKash TrxID Verified ✓",
  },
  {
    id: "cloud",
    label: "Free Cloud Vault",
    stat: "25 GB Cloud",
    desc: "Store product photography, invoices, multi-user staff accounts, and 1-click full snapshots.",
    icon: Cloud,
    angle: 120,
    pill: "Cloud Sync 100% Safe",
  },
  {
    id: "dm",
    label: "DM-to-Order AI",
    stat: "2.1s Parse",
    desc: "Paste messy WhatsApp, Instagram, Messenger, or TikTok chats → instant structured order.",
    icon: MessageSquareText,
    angle: 180,
    pill: "Parsed 2x Hoodie · 99%",
  },
  {
    id: "shield",
    label: "COD Risk Shield",
    stat: "-68% Returns",
    desc: "Scores every buyer from 0–100 to catch fake COD orders before wasting courier delivery fees.",
    icon: ShieldCheck,
    angle: 240,
    pill: "High Risk Flagged 82/100",
  },
  {
    id: "tracking",
    label: "Live Tracking",
    stat: "Real-Time",
    desc: "Send customers a branded tracking link & 4x6 thermal courier label automatically.",
    icon: Truck,
    angle: 300,
    pill: "Parcel Dispatched →",
  },
];

export function RoyalMotionShowcase() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [selectedId, setSelectedId] = useState<string>("ai");
  const [autoCycle, setAutoCycle] = useState(true);

  useEffect(() => {
    if (!autoCycle) return;
    const timer = setInterval(() => {
      setSelectedId((prev) => {
        const idx = ORBIT_NODES.findIndex((n) => n.id === prev);
        return ORBIT_NODES[(idx + 1) % ORBIT_NODES.length].id;
      });
    }, 3800);
    return () => clearInterval(timer);
  }, [autoCycle]);

  const active = ORBIT_NODES.find((n) => n.id === selectedId) || ORBIT_NODES[0];
  const ActiveIcon = active.icon;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SpotlightCard
        hoverLift={false}
        className="overflow-hidden border-jade/25 bg-brand-banner p-6 sm:p-10"
        glowColor={isDark ? "rgba(183, 132, 247, 0.16)" : "rgba(14, 165, 233, 0.18)"}
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Interactive Orbital Engine with Continuous Running Energy Beams */}
          <div className="lg:col-span-6 flex items-center justify-center py-4">
            <div className="relative flex h-[320px] w-[320px] sm:h-[380px] sm:w-[380px] items-center justify-center">
              {/* Running SVG Energy Spokes with Traveling Photon Pulses */}
              <svg
                viewBox="0 0 380 380"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="spokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={isDark ? "#B784F7" : "#38BDF8"} />
                    <stop offset="50%" stopColor={isDark ? "#FFFFFF" : "#0284C7"} />
                    <stop offset="100%" stopColor={isDark ? "#9B1C3A" : "#2563EB"} />
                  </linearGradient>
                </defs>
                {ORBIT_NODES.map((node, i) => {
                  const rad = (node.angle * Math.PI) / 180;
                  const x2 = 190 + Math.cos(rad) * 130;
                  const y2 = 190 + Math.sin(rad) * 130;
                  const isActive = node.id === selectedId;
                  return (
                    <g key={node.id}>
                      <line
                        x1="190"
                        y1="190"
                        x2={x2}
                        y2={y2}
                        stroke={
                          isActive
                            ? isDark
                              ? "rgba(255,255,255,0.4)"
                              : "rgba(2,132,199,0.45)"
                            : isDark
                            ? "rgba(183,132,247,0.16)"
                            : "rgba(14,165,233,0.22)"
                        }
                        strokeWidth={isActive ? "1.8" : "1"}
                      />
                      <motion.line
                        x1="190"
                        y1="190"
                        x2={x2}
                        y2={y2}
                        stroke="url(#spokeGrad)"
                        strokeWidth={isActive ? "2.6" : "1.8"}
                        strokeLinecap="round"
                        strokeDasharray="16 120"
                        animate={{ strokeDashoffset: [136, 0] }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: "linear",
                          delay: i * 0.32,
                        }}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Outer Running Sky / Royal Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 rounded-full border border-dashed border-sky-400/50 dark:border-purple-300/35"
              />
              {/* Middle Counter-Rotating Accent Ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute inset-12 rounded-full border border-blue-500/40 dark:border-[#9B1C3A]/60"
              />
              {/* Breathing Radial Core Aura */}
              <motion.div
                animate={{ scale: [1, 1.18, 1], opacity: [0.42, 0.78, 0.42] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute h-40 w-40 rounded-full bg-gradient-to-tr from-sky-300/55 via-blue-400/40 to-cyan-200/50 dark:from-[#6B21A8]/45 dark:via-[#881337]/45 dark:to-white/20 blur-2xl"
              />

              {/* Central Prism Core */}
              <motion.div
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-20 flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center rounded-3xl border border-sky-300/40 dark:border-white/30 bg-gradient-to-br from-[#0B172A] via-[#0F2942] to-[#1D4ED8] dark:from-[#1B0D2B] dark:via-[#0B0512] dark:to-[#32081A] shadow-[0_0_45px_-8px_rgba(14,165,233,0.55)] dark:shadow-[0_0_55px_-8px_rgba(183,132,247,0.65)] text-center p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg border border-white/25">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="mt-2 font-display text-xs font-bold text-white">
                  SELLORA AI
                </span>
                <span className="font-mono text-[9px] text-sky-200 dark:text-purple-200/85">
                  RUNNING LIVE
                </span>
              </motion.div>

              {/* 6 Interactive Orbiting Module Nodes */}
              {ORBIT_NODES.map((node, idx) => {
                const Icon = node.icon;
                const rad = (node.angle * Math.PI) / 180;
                const radius = 128;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;
                const isSelected = node.id === selectedId;

                return (
                  <motion.button
                    key={node.id}
                    onClick={() => {
                      setAutoCycle(false);
                      setSelectedId(node.id);
                    }}
                    initial={{ opacity: 0, scale: 0.7 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    animate={{
                      y: [y - 5, y + 5, y - 5],
                    }}
                    transition={{
                      y: {
                        duration: 3 + idx * 0.3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                    }}
                    style={{ x }}
                    className={cn(
                      "absolute z-30 flex flex-col items-center gap-1 rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all cursor-pointer",
                      isSelected
                        ? "border-transparent bg-brand-gradient text-white scale-110 shadow-[0_10px_28px_-6px_rgba(2,132,199,0.5)] dark:shadow-[0_10px_28px_-6px_rgba(124,58,237,0.55)]"
                        : "border-jade/25 bg-surface/95 text-ink hover:border-jade/60 shadow-sm"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-[10px] font-bold whitespace-nowrap">
                      {node.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right Live Telemetry Inspector */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-jade/25 bg-surface/85 px-3.5 py-1.5 text-xs font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-jade animate-pulse" />
              <span>Continuous Live Commerce Engine</span>
            </div>

            <h2 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              Six Autonomous Engines Working In{" "}
              <span className="text-gradient-aurora">Perfect Harmony.</span>
            </h2>

            <p className="text-sm leading-relaxed text-muted">
              Watch live data packets flow across your AI Co-Pilot, 8 payment gateways, 25 GB free cloud vault, and parcel tracking—or click any orbiting module to inspect it directly.
            </p>

            {/* Animated Active Node Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="rounded-2xl border border-jade/25 bg-surface/92 dark:bg-gradient-to-br dark:from-[#1C0E2E]/90 dark:to-[#2D0819]/80 p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-lg border border-white/25">
                      <ActiveIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-display text-lg font-bold text-ink">
                        {active.label}
                      </div>
                      <div className="font-mono text-xs text-jade font-semibold">{active.stat}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-jade/30 bg-jade/12 px-3 py-1 font-mono text-[10px] font-bold text-ink">
                    <CheckCircle2 className="h-3 w-3 text-jade" />
                    {active.pill}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-muted">
                  {active.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Quick Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {ORBIT_NODES.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    setAutoCycle(false);
                    setSelectedId(n.id);
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold transition-all",
                    n.id === selectedId
                      ? "border-transparent bg-brand-gradient text-white"
                      : "border-jade/25 bg-surface/85 text-muted hover:text-ink hover:border-jade/55"
                  )}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
