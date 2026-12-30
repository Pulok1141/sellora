"use client";

import React, { useState } from "react";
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
  const [selectedId, setSelectedId] = useState<string>("ai");
  const active = ORBIT_NODES.find((n) => n.id === selectedId) || ORBIT_NODES[0];
  const ActiveIcon = active.icon;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SpotlightCard
        hoverLift={false}
        className="overflow-hidden border-white/15 bg-gradient-to-br from-[#12081D]/90 via-[#08040E]/95 to-[#240714]/90 p-6 sm:p-10"
        glowColor="rgba(192, 132, 252, 0.24)"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Interactive Orbital Engine Animation */}
          <div className="lg:col-span-6 flex items-center justify-center py-4">
            <div className="relative flex h-[310px] w-[310px] sm:h-[370px] sm:w-[370px] items-center justify-center">
              {/* Outer Pulsing Royal Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 rounded-full border border-dashed border-purple-400/35"
              />
              {/* Middle Counter-Rotating Maroon Ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                className="absolute inset-12 rounded-full border border-rose-500/40"
              />
              {/* Glowing Radial Core Aura */}
              <motion.div
                animate={{ scale: [1, 1.14, 1], opacity: [0.45, 0.75, 0.45] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute h-40 w-40 rounded-full bg-gradient-to-tr from-[#9333EA]/40 via-[#9F1239]/40 to-white/20 blur-2xl"
              />

              {/* Central Prism Core */}
              <motion.div
                whileHover={{ scale: 1.07 }}
                className="relative z-20 flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center rounded-3xl border border-white/30 bg-gradient-to-br from-[#1B0D2B] via-[#0B0512] to-[#32081A] shadow-[0_0_55px_-8px_rgba(168,85,247,0.65)] text-center p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A855F7] to-[#BE123C] text-white shadow-lg">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="mt-2 font-display text-xs font-bold text-white">
                  NUVIO CORE
                </span>
                <span className="font-mono text-[9px] text-purple-200/80">
                  LIVE SYNC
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
                    onClick={() => setSelectedId(node.id)}
                    initial={{ opacity: 0, scale: 0.7 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    animate={{
                      y: [y - 4, y + 4, y - 4],
                    }}
                    transition={{
                      y: {
                        duration: 3.4 + idx * 0.35,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                    }}
                    style={{ x }}
                    className={cn(
                      "absolute z-30 flex flex-col items-center gap-1 rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all cursor-pointer",
                      isSelected
                        ? "border-white bg-gradient-to-br from-[#9333EA] to-[#9F1239] text-white scale-110 shadow-[0_0_30px_-4px_rgba(192,132,252,0.85)]"
                        : "border-white/15 bg-[#120A1C]/90 text-purple-100 hover:border-purple-400/60"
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
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white">
              <span className="h-2 w-2 rounded-full bg-[#C084FC] animate-pulse" />
              <span>Interactive Animated Commerce Architecture</span>
            </div>

            <h2 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              Six Autonomous Engines Working In{" "}
              <span className="text-gradient-aurora">Perfect Harmony.</span>
            </h2>

            <p className="text-sm leading-relaxed text-muted">
              Click any orbiting module on the left to inspect how Nuvio OS connects social chats, Bangladeshi & global payments, AI intelligence, and high-capacity cloud backups into one luxury operating system.
            </p>

            {/* Animated Active Node Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="rounded-2xl border border-white/20 bg-gradient-to-br from-[#1C0E2E]/90 to-[#2D0819]/80 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#9333EA] to-[#BE123C] text-white shadow-lg">
                      <ActiveIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-display text-lg font-bold text-white">
                        {active.label}
                      </div>
                      <div className="font-mono text-xs text-purple-200">{active.stat}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[10px] font-bold text-white">
                    <CheckCircle2 className="h-3 w-3 text-[#C084FC]" />
                    {active.pill}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-purple-100/85">
                  {active.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Quick Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {ORBIT_NODES.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold transition-all",
                    n.id === selectedId
                      ? "border-white bg-white text-[#120A1A]"
                      : "border-white/15 bg-white/5 text-purple-200 hover:border-purple-400/50"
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
