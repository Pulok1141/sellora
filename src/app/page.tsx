"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Zap,
  ShieldAlert,
  TrendingUp,
  Layers,
  Store,
  FileText,
  BrainCircuit,
  MessageSquareText,
  Check,
  Play,
  Loader2,
  Cpu,
  Clock,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/brand-logo";
import {
  AuroraBackdrop,
  SpotlightCard,
  TiltCard,
  ScrollProgressBeam,
  MarqueeStrip,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
  NeuralOrb,
  AnimatedNumber,
} from "@/components/ui/motion-primitives";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { InstallAppButton } from "@/components/ui/install-app-button";
import { RoyalMotionShowcase } from "@/components/home/royal-motion-showcase";
import { cn, formatMoney } from "@/lib/format";
import type { ParsedOrderResult } from "@/lib/ai-parser";

const HERO_SAMPLES = [
  {
    label: "WhatsApp COD",
    channel: "WHATSAPP",
    text: "Hi! Name: Zara Malik, phone +1 415-820-9142. Send 2 Aurora Hoodies and 1 Solaris Serum to 840 Mission St Apt 9B San Francisco. Cash on delivery, urgent today!",
  },
  {
    label: "Instagram DM",
    channel: "INSTAGRAM",
    text: "Heyy I'm Ethan Brooks (646-550-2218), just paid via card! Please ship 1 Obsidian Wallet + 2 Noir Amber Candles to 315 Wythe Ave Brooklyn, gift wrap please!",
  },
  {
    label: "TikTok Rush",
    channel: "TIKTOK",
    text: "Need 3 Solaris Glow Serums ASAP for Maya Chen 310-774-9901 deliver to 1200 Ocean Ave Santa Monica prepaid",
  },
];

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "Nuvio Neural Core AI (6-in-1)",
    desc: "Connected live to your database. Audits profit leaks, predicts stockouts, crafts viral copy & DM closers, and executes 1-click store actions.",
    accent: "text-jade",
    glow: "rgba(20, 241, 201, 0.2)",
  },
  {
    icon: MessageSquareText,
    title: "2-Second AI Chat-to-Order",
    desc: "Paste messy WhatsApp, Instagram, Messenger, or TikTok chats. Automatically matches catalog SKUs, quantities, address, phone, and payment.",
    accent: "text-coral",
    glow: "rgba(255, 107, 74, 0.2)",
  },
  {
    icon: Layers,
    title: "Kanban & Smart Order Pipeline",
    desc: "Track Pending → Confirmed → Packed → Shipped → Delivered with atomic stock deduction and automatic return restocking.",
    accent: "text-amberlux",
    glow: "rgba(255, 184, 77, 0.2)",
  },
  {
    icon: ShieldAlert,
    title: "COD Fraud & Return Risk Shield",
    desc: "Scores every buyer from 0–100 based on delivery history so you catch serial returners before wasting courier fees.",
    accent: "text-rose-400",
    glow: "rgba(251, 113, 133, 0.2)",
  },
  {
    icon: Store,
    title: "Instant Self-Checkout Storefront",
    desc: "Every brand gets a live mobile-first shop link (/s/your-brand) for IG & TikTok bios that feeds directly into your order pipeline.",
    accent: "text-orchid",
    glow: "rgba(192, 132, 252, 0.2)",
  },
  {
    icon: FileText,
    title: "Branded Invoices & Live Tracking",
    desc: "1-click printable PDF invoices, thermal shipping slips, and live animated parcel tracking portals customers love.",
    accent: "text-cyan-400",
    glow: "rgba(56, 189, 248, 0.2)",
  },
];

const PRICING_TIERS = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    desc: "Launch your first social store with zero upfront risk.",
    features: [
      "Up to 30 orders / month",
      "AI Chat-to-Order parser",
      "Inventory & profit tracking",
      "Live tracking links & PDF invoices",
    ],
    cta: "Start Free",
    featured: false,
  },
  {
    name: "Starter",
    monthly: 1490,
    yearly: 1190,
    desc: "For growing Instagram & WhatsApp solo founders.",
    features: [
      "Up to 300 orders / month",
      "Full Nuvio Neural Core AI Co-Pilot",
      "Branded watermark-free invoices",
      "Instant Mini-Storefront link",
      "COD Risk Shield alerts",
    ],
    cta: "Start Starter",
    featured: false,
  },
  {
    name: "Growth",
    monthly: 3990,
    yearly: 3190,
    desc: "Complete OS for fast-scaling social commerce brands.",
    features: [
      "Up to 2,000 orders / month",
      "Unlimited AI Studio & Store Audits",
      "1-Click Agentic AI DB Actions",
      "Ad-ROAS & Expense Net Profit Ledger",
      "5 Team seats + WhatsApp Templates",
    ],
    cta: "Launch Growth",
    featured: true,
  },
  {
    name: "Scale",
    monthly: 9990,
    yearly: 7990,
    desc: "High-volume multi-channel brands & agencies.",
    features: [
      "Unlimited monthly orders",
      "Multi-storefront management",
      "Custom Gemini API / Priority AI",
      "API webhooks & courier integrations",
      "Dedicated onboarding concierge",
    ],
    cta: "Scale Unlimited",
    featured: false,
  },
];

const SHOWCASE_PRODUCTS = [
  {
    name: "Aurora Silk Oversized Hoodie",
    price: "৳2,650",
    tag: "Streetwear",
    image: "/images/hoodie.jpg",
  },
  {
    name: "Solaris Glow Peptide Serum",
    price: "৳1,650",
    tag: "Skincare",
    image: "/images/serum.jpg",
  },
  {
    name: "AeroTech Minimalist Crossbody",
    price: "৳2,490",
    tag: "Accessories",
    image: "/images/crossbody.jpg",
  },
  {
    name: "Noir Amber Soy Candle",
    price: "৳1,190",
    tag: "Lifestyle",
    image: "/images/candle.jpg",
  },
];

const ECOSYSTEM_MARQUEE = [
  "WhatsApp Business",
  "Instagram DM",
  "Facebook Messenger",
  "TikTok Shop",
  "Steadfast Courier",
  "Pathao Parcel",
  "RedX Logistics",
  "bKash & Nagad Ready",
  "AI Profit Leak Audit",
  "COD Fraud Risk Shield",
  "15-Sec Mini-Storefront",
  "Installable Mobile + PC App",
];

export default function LandingPage() {
  const router = useRouter();
  const [demoLoading, setDemoLoading] = useState(false);

  // Live Hero AI Sandbox
  const [chatText, setChatText] = useState(HERO_SAMPLES[0].text);
  const [chatChannel, setChatChannel] = useState(HERO_SAMPLES[0].channel);
  const [parsing, setParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<ParsedOrderResult | null>(null);

  // Interactive ROI Calculator
  const [dailyOrders, setDailyOrders] = useState(35);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  const hoursSavedMonthly = Math.round(dailyOrders * 30 * 0.065);
  const fakeCodSavedMonthly = Math.round(dailyOrders * 30 * 0.06 * 150);
  const extraProfitMonthly = Math.round(dailyOrders * 30 * 140 + fakeCodSavedMonthly);

  const handleDemoLaunch = async () => {
    setDemoLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo: true }),
      });
      if (!res.ok) throw new Error("Could not load demo");
      toast.success("Welcome to Mahmudul Hasan Pulok Live Workspace!");
      router.push("/dashboard");
    } catch {
      toast.error("Demo login failed — try Sign Up or Sign In");
    } finally {
      setDemoLoading(false);
    }
  };

  const runLiveHeroParse = async (overrideText?: string, overrideChannel?: string) => {
    const msg = overrideText ?? chatText;
    const ch = overrideChannel ?? chatChannel;
    if (!msg.trim()) return;
    setParsing(true);
    try {
      const res = await fetch("/api/ai/parse-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, channel: ch, demoPreview: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setParsedResult(data);
    } catch {
      toast.error("Extraction preview failed");
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ScrollProgressBeam />
      <AuroraBackdrop />

      {/* Top Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-canvas/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-3.5 sm:px-6 lg:px-8">
          <Link href="/">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted lg:flex">
            <a href="#gallery" className="hover:text-jade transition-colors">
              Showcase
            </a>
            <a href="#features" className="hover:text-jade transition-colors">
              Platform
            </a>
            <a href="#roi" className="hover:text-jade transition-colors">
              ROI Calculator
            </a>
            <a href="#pricing" className="hover:text-jade transition-colors">
              Pricing
            </a>
            <Link href="/s/mahmudul-hasan-pulok" className="hover:text-coral transition-colors flex items-center gap-1">
              <Store className="h-3.5 w-3.5" />
              Live Mini-Store
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <PaletteSwitcher compact />
            <InstallAppButton variant="compact" className="hidden sm:inline-flex" />
            <Link
              href="/login"
              className="hidden md:inline-flex rounded-xl px-3.5 py-2 text-sm font-semibold text-muted hover:text-ink transition-colors"
            >
              Sign In
            </Link>
            <MagneticButton onClick={handleDemoLaunch} disabled={demoLoading} size="sm">
              {demoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span>Live Demo</span>
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-jade/30 bg-jade/10 px-3.5 py-1.5 text-xs font-semibold text-jade">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Powered by Nuvio Neural Core AI · Built for Social Commerce</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              Turn Chaotic Social DMs Into{" "}
              <span className="text-gradient-aurora">Automated Profit.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              The all-in-one operating system for <strong className="text-ink">WhatsApp, Instagram, Messenger & TikTok</strong> sellers. Extract orders with AI in 2 seconds, sync inventory atomically, block fake COD returns, send live parcel tracking, and let an autonomous AI Co-Pilot scale your net profit.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <MagneticButton onClick={handleDemoLaunch} disabled={demoLoading} size="lg">
                {demoLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Zap className="h-5 w-5" />
                )}
                <span>Launch Instant Live Demo</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <Link href="/signup">
                <MagneticButton variant="glass" size="lg">
                  <span>Create Your Store Free</span>
                </MagneticButton>
              </Link>

              <InstallAppButton variant="hero" />
            </div>

            {/* Trust Micro-metrics */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <div className="font-display text-2xl font-bold text-jade">2.1s</div>
                <div className="text-xs text-muted">DM-to-Order AI Speed</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-amberlux">-68%</div>
                <div className="text-xs text-muted">Fake COD Return Loss</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-coral">6-in-1</div>
                <div className="text-xs text-muted">Autonomous AI Skills</div>
              </div>
            </div>
          </motion.div>

          {/* Right Hero: Live Interactive Neural Chat-to-Order Sandbox */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <SpotlightCard
              hoverLift={false}
              className="border-jade/30 p-5 sm:p-6"
              glowColor="rgba(20, 241, 201, 0.22)"
            >
              {/* Scanline beam when parsing */}
              <AnimatePresence>
                {parsing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl bg-jade/5"
                  >
                    <div className="animate-scan-beam h-20 w-full bg-gradient-to-b from-transparent via-jade/30 to-transparent" />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <NeuralOrb size="sm" />
                  <div>
                    <div className="font-display text-sm font-bold text-ink">
                      Try Live AI Order Extractor
                    </div>
                    <div className="text-[11px] text-muted">
                      Real neural parsing engine — test right here
                    </div>
                  </div>
                </div>
                <span className="rounded-full border border-coral/30 bg-coral/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-coral">
                  Interactive
                </span>
              </div>

              {/* Sample Preset Pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {HERO_SAMPLES.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => {
                      setChatText(s.text);
                      setChatChannel(s.channel);
                      runLiveHeroParse(s.text, s.channel);
                    }}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-semibold transition-all",
                      chatText === s.text
                        ? "border-jade/50 bg-jade/15 text-jade"
                        : "border-white/10 bg-surface/60 text-muted hover:text-ink"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                className="mt-3 w-full resize-none rounded-xl border border-white/10 bg-canvas/80 p-3 text-xs leading-relaxed text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
                placeholder="Paste any messy customer WhatsApp or Instagram DM..."
              />

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-muted">
                  Channel: <strong className="text-jade">{chatChannel}</strong>
                </span>
                <MagneticButton
                  size="sm"
                  onClick={() => runLiveHeroParse()}
                  disabled={parsing}
                >
                  {parsing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Cpu className="h-3.5 w-3.5" />
                  )}
                  <span>Extract Structured Order</span>
                </MagneticButton>
              </div>

              {/* Extracted Live Preview */}
              <AnimatePresence mode="wait">
                {parsedResult ? (
                  <motion.div
                    key={parsedResult.customerName + parsedResult.items.length}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-4 rounded-xl border border-jade/30 bg-canvas/85 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-jade flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        Extracted ({parsedResult.confidence}% Confidence)
                      </span>
                      <span className="rounded-md bg-amberlux/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amberlux">
                        {parsedResult.paymentMethod} · {parsedResult.paymentStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-surface/70 p-2">
                        <div className="text-[10px] text-muted">Customer</div>
                        <div className="font-semibold text-ink truncate">
                          {parsedResult.customerName}
                        </div>
                      </div>
                      <div className="rounded-lg bg-surface/70 p-2">
                        <div className="text-[10px] text-muted">Phone</div>
                        <div className="font-mono font-semibold text-ink truncate">
                          {parsedResult.customerPhone || "Auto-linked"}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg bg-surface/70 p-2 text-xs">
                      <div className="text-[10px] text-muted">Matched Live Inventory Items</div>
                      <div className="mt-1 space-y-1">
                        {parsedResult.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="font-medium text-ink">
                              {item.quantity}x {item.productName}
                            </span>
                            <span className="font-mono font-bold text-jade">
                              {formatMoney(item.unitPriceCents * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 rounded-xl border border-dashed border-white/15 bg-canvas/40 p-4 text-center text-xs text-muted"
                  >
                    Click <strong className="text-jade">Extract Structured Order</strong> above to watch Nuvio AI parse customer details, catalog SKUs, and payment type live!
                  </motion.div>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* Ecosystem Kinetic Marquee */}
      <MarqueeStrip items={ECOSYSTEM_MARQUEE} />

      {/* Interactive Royal Purple · Black · Maroon · White Orbital Animation */}
      <RoyalMotionShowcase />

      {/* Studio Visual Showcase Gallery */}
      <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-4"
          >
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">
              Built-In Luxury Storefront
            </span>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Your Bio Link Becomes A{" "}
              <span className="text-gradient-aurora">High-Converting Boutique.</span>
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Every brand on Nuvio OS receives an instant mobile + desktop storefront with studio imagery, live stock badges, and 15-second Cash on Delivery or Card checkout that feeds straight into your fulfillment pipeline.
            </p>
            <div className="overflow-hidden rounded-2xl border border-jade/25 shadow-2xl">
              <img
                src="/images/hero-commerce.jpg"
                alt="Curated Luxury Commerce Collection"
                className="h-48 w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <Link href="/s/mahmudul-hasan-pulok" className="inline-block pt-1">
              <MagneticButton size="sm" variant="coral">
                <Store className="h-4 w-4" />
                <span>Explore Mahmudul Hasan Pulok Storefront</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </Link>
          </motion.div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            {SHOWCASE_PRODUCTS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <Link href="/s/mahmudul-hasan-pulok">
                  <TiltCard className="p-3 h-full">
                    <div className="relative overflow-hidden rounded-xl aspect-square">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-canvas/85 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold text-jade border border-jade/30">
                        {item.tag}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 px-1">
                      <div className="truncate font-display text-xs sm:text-sm font-bold text-ink">
                        {item.name}
                      </div>
                      <span className="shrink-0 font-mono text-xs sm:text-sm font-bold text-amberlux">
                        {item.price}
                      </span>
                    </div>
                  </TiltCard>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-jade">
            Built For Long-Term Scale
          </span>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Every System Your Social Brand Needs —{" "}
            <span className="text-gradient-jade">Zero Spreadsheets.</span>
          </h2>
          <p className="text-sm text-muted sm:text-base">
            Designed as a sticky operational backbone with a deeply integrated autonomous AI agent.
          </p>
        </div>

        <StaggerContainer className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <StaggerItem key={feat.title}>
                <SpotlightCard glowColor={feat.glow} className="h-full p-6">
                  <div
                    className={cn(
                      "mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-surface-elevated",
                      feat.accent
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{feat.desc}</p>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* Interactive ROI & Revenue Calculator */}
      <section id="roi" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <SpotlightCard
          hoverLift={false}
          className="border-amberlux/25 p-7 sm:p-10"
          glowColor="rgba(255, 184, 77, 0.18)"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-amberlux/15 px-3 py-1 text-xs font-semibold text-amberlux border border-amberlux/30">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Interactive Profit Impact Calculator</span>
              </div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                How much money is manual DM chaos costing you?
              </h2>
              <p className="text-sm text-muted">
                Slide to match your daily WhatsApp, Instagram & TikTok order volume to calculate your monthly upside.
              </p>

              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Daily Social Orders</span>
                  <span className="font-mono text-xl font-bold text-jade">
                    {dailyOrders} orders/day
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={dailyOrders}
                  onChange={(e) => setDailyOrders(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-elevated accent-jade"
                />
                <div className="flex justify-between font-mono text-[10px] text-muted">
                  <span>5/day (Starter)</span>
                  <span>50/day (Growing)</span>
                  <span>200/day (Scale)</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid gap-3.5 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-canvas/75 p-4">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Clock className="h-4 w-4 text-jade" />
                  <span>Admin Time Reclaimed</span>
                </div>
                <div className="mt-2 font-display text-3xl font-bold text-jade">
                  <AnimatedNumber value={hoursSavedMonthly} suffix=" hrs" />
                </div>
                <div className="text-[11px] text-muted mt-0.5">Saved every month</div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-canvas/75 p-4">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <ShieldAlert className="h-4 w-4 text-coral" />
                  <span>COD Returns Prevented</span>
                </div>
                <div className="mt-2 font-display text-3xl font-bold text-coral">
                  <AnimatedNumber value={fakeCodSavedMonthly} prefix="৳" />
                </div>
                <div className="text-[11px] text-muted mt-0.5">Saved shipping losses/mo</div>
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-jade/35 bg-gradient-to-br from-jade/15 via-cyan-500/10 to-amberlux/10 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-jade">
                    <DollarSign className="h-4 w-4" />
                    <span>Projected Monthly Net Profit Lift</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase text-amberlux font-bold">
                    +Repeat VIP Lift
                  </span>
                </div>
                <div className="mt-2 font-display text-4xl font-bold text-ink">
                  <AnimatedNumber value={extraProfitMonthly} prefix="+৳" suffix="/mo" />
                </div>
                <p className="mt-1 text-xs text-muted">
                  Pays for Nuvio Growth (৳3,990/mo) by{" "}
                  <strong className="text-jade">{Math.max(2, Math.round(extraProfitMonthly / 3990))}x</strong> every single month.
                </p>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">
            Transparent SaaS Pricing
          </span>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Start Free. Scale To Thousands Of Orders.
          </h2>

          {/* Animated Spring Billing Toggle */}
          <div className="relative inline-flex items-center rounded-full border border-white/10 bg-surface/80 p-1">
            {(["monthly", "yearly"] as const).map((cycle) => (
              <button
                key={cycle}
                onClick={() => setBillingCycle(cycle)}
                className={cn(
                  "relative rounded-full px-5 py-2 text-xs font-bold capitalize transition-colors",
                  billingCycle === cycle ? "text-white" : "text-muted hover:text-ink"
                )}
              >
                {billingCycle === cycle && (
                  <motion.span
                    layoutId="billingPill"
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="absolute inset-0 z-0 rounded-full bg-gradient-to-r from-[#6B21A8] to-[#881337]"
                  />
                )}
                <span className="relative z-10">
                  {cycle === "yearly" ? "Yearly (Save 20%)" : "Monthly"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PRICING_TIERS.map((tier) => {
            const price = billingCycle === "yearly" ? tier.yearly : tier.monthly;
            return (
              <SpotlightCard
                key={tier.name}
                className={cn(
                  "flex flex-col justify-between p-6",
                  tier.featured && "border-jade/50 ring-1 ring-jade/30"
                )}
                glowColor={
                  tier.featured
                    ? "rgba(20, 241, 201, 0.25)"
                    : "rgba(192, 132, 252, 0.14)"
                }
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-ink">{tier.name}</h3>
                    {tier.featured && (
                      <span className="rounded-full bg-gradient-to-r from-jade to-amberlux px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#041014]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-muted min-h-[32px]">{tier.desc}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-ink tabular-nums">
                      ৳{price.toLocaleString("en-US")}
                    </span>
                    <span className="text-xs text-muted">/month</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-xs text-muted">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jade" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href="/signup" className="mt-7 block">
                  <MagneticButton
                    variant={tier.featured ? "aurora" : "glass"}
                    className="w-full"
                    size="sm"
                  >
                    {tier.cta}
                  </MagneticButton>
                </Link>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo />
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} Nuvio Commerce OS. Built for high-growth social commerce brands.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted">
            <Link href="/s/mahmudul-hasan-pulok" className="hover:text-jade">
              Demo Storefront
            </Link>
            <Link href="/track/NV-1049" className="hover:text-jade">
              Live Parcel Tracker
            </Link>
            <Link href="/login" className="hover:text-jade">
              Merchant Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
