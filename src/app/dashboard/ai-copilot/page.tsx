"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  ShieldAlert,
  Sparkles,
  MessageSquareHeart,
  Megaphone,
  Calculator,
  Send,
  Zap,
  CheckCircle2,
  Loader2,
  Copy,
  PlusCircle,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  SpotlightCard,
  MagneticButton,
  NeuralOrb,
} from "@/components/ui/motion-primitives";
import { RichAiText } from "@/components/ui/rich-text";
import { useTheme } from "@/components/providers";
import { cn, formatMoney } from "@/lib/format";
import type { AiExecutableAction, AiMetricChip } from "@/lib/ai-brain";

type TabId = "copilot" | "audit" | "copy" | "dm-closer" | "growth";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "copilot", label: "Autonomous Co-Pilot", icon: BrainCircuit },
  { id: "audit", label: "Profit Leak Auditor", icon: ShieldAlert },
  { id: "copy", label: "Product Copy & Pricing", icon: Sparkles },
  { id: "dm-closer", label: "DM Objection Closer", icon: MessageSquareHeart },
  { id: "growth", label: "Campaign & Profit Lab", icon: Megaphone },
];

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  engine?: string;
  metrics?: AiMetricChip[];
  actions?: AiExecutableAction[];
  followUps?: string[];
}

export default function AiCopilotPage() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>("copilot");
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [doneActions, setDoneActions] = useState<Record<string, boolean>>({});

  // Tab 1: Co-Pilot Chat
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "init",
      role: "assistant",
      engine: "nuvio-neural-core",
      content:
        "Welcome to **Sellora Neural Core AI** — your autonomous Chief Operating Officer wired directly into your live database.\n\nI can **audit profit leaks**, **forecast inventory stockouts**, **flag risky COD buyers**, **write viral product & campaign copy**, **crush DM objections**, and **execute real database updates in 1 click**.",
      followUps: [
        "Give me today's CEO briefing",
        "Analyze my true net profit, ad ROAS & biggest leaks",
        "Which products are about to run out of stock?",
        "Show me my high-risk COD buyers & VIP champions",
      ],
    },
  ]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Tab 2: Store Audit
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditData, setAuditData] = useState<{
    engine: string;
    healthScore: number;
    grade: string;
    executiveSummary: string;
    currencySymbol: string;
    profitLeaks: Array<{
      id: string;
      severity: "HIGH" | "MEDIUM" | "LOW";
      title: string;
      detail: string;
      impactCents: number;
      fixLabel: string;
      actionType?: AiExecutableAction["type"];
      actionPayload?: Record<string, unknown>;
    }>;
    restockForecast: Array<{
      productId: string;
      name: string;
      sku: string;
      currentStock: number;
      daysRemaining: number;
      suggestedReorderQty: number;
      restockCostCents: number;
      projectedRevenueCents: number;
      urgent: boolean;
    }>;
    growthPlaybook: Array<{
      title: string;
      estimatedMonthlyUpsideCents: number;
      effort: string;
      summary: string;
    }>;
  } | null>(null);

  // Tab 3: Product Copy Studio
  const [copyName, setCopyName] = useState("Obsidian Silk Bomber Jacket");
  const [copyCategory, setCopyCategory] = useState("Streetwear");
  const [copyCost, setCopyCost] = useState("950");
  const [copyLoading, setCopyLoading] = useState(false);
  const [copyOut, setCopyOut] = useState<{
    productName: string;
    category: string;
    pricing: {
      costCents: number;
      recommendedPriceCents: number;
      anchorPriceCents: number;
      profitPerUnitCents: number;
      netMarginPct: number;
      currencySymbol: string;
    };
    storefrontDescription: string;
    instagramCaption: string;
    whatsappPitch: string;
    adHooks: string[];
  } | null>(null);

  // Tab 4: DM Closer
  const [dmInput, setDmInput] = useState(
    "Hey! I love the Aurora Hoodie but ৳2,650 feels a bit expensive — do you have any discount or Cash on Delivery?"
  );
  const [dmTone, setDmTone] = useState<"LUXURY" | "FRIENDLY" | "CLOSER">("LUXURY");
  const [dmLoading, setDmLoading] = useState(false);
  const [dmOut, setDmOut] = useState<{
    replies: Array<{ label: string; text: string }>;
    closingTip: string;
  } | null>(null);

  // Tab 5: Campaign & Pricing Lab
  const [campGoal, setCampGoal] = useState("VIP_PROMO");
  const [campOffer, setCampOffer] = useState("15% OFF + Free Express Shipping");
  const [campLoading, setCampLoading] = useState(false);
  const [campOut, setCampOut] = useState<{
    campaignName: string;
    audienceCount: number;
    whatsappBroadcast: string;
    instagramStorySlides: string[];
    tiktokHook: string;
    followUpMessage: string;
  } | null>(null);

  const [simCost, setSimCost] = useState("650");
  const [simPrice, setSimPrice] = useState("2150");
  const [simShipping, setSimShipping] = useState("120");
  const [simCpa, setSimCpa] = useState("350");
  const [simReturn, setSimReturn] = useState("7");
  const [simOut, setSimOut] = useState<{
    currencySymbol: string;
    unitEconomics: {
      grossMarginPct: number;
      expectedNetPerOrderCents: number;
      breakevenRoas: number;
      bundlePriceCents: number;
      bundleNetProfitCents: number;
    };
    projections: Array<{
      monthlyOrders: number;
      monthlyRevenueCents: number;
      monthlyNetProfitCents: number;
    }>;
    aiVerdict: string;
  } | null>(null);

  const getAiHeaders = () => {
    const key = typeof window !== "undefined" ? window.localStorage.getItem("nuvio_gemini_key") : "";
    return {
      "Content-Type": "application/json",
      ...(key ? { "x-gemini-key": key } : {}),
    };
  };

  useEffect(() => {
    if (messages.length > 1 && chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const loadAudit = async () => {
    setAuditLoading(true);
    try {
      const res = await fetch("/api/ai/audit", { headers: getAiHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAuditData(data);
    } catch {
      toast.error("Failed to run neural audit");
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "audit" && !auditData) {
      loadAudit();
    }
  }, [activeTab, auditData]);

  const sendCopilot = async (overrideText?: string) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || chatLoading) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: text }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: getAiHeaders(),
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          engine: data.engine,
          metrics: data.metrics,
          actions: data.actions,
          followUps: data.followUps,
        },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI error");
    } finally {
      setChatLoading(false);
    }
  };

  const executeAgentAction = async (
    id: string,
    type: AiExecutableAction["type"],
    payload: Record<string, unknown>
  ) => {
    setExecutingId(id);
    try {
      const res = await fetch("/api/ai/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDoneActions((prev) => ({ ...prev, [id]: true }));
      toast.success(data.summary || "Executed successfully!");
      if (activeTab === "audit") loadAudit();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Execution failed");
    } finally {
      setExecutingId(null);
    }
  };

  const generateCopy = async () => {
    setCopyLoading(true);
    try {
      const res = await fetch("/api/ai/studio", {
        method: "POST",
        headers: getAiHeaders(),
        body: JSON.stringify({
          task: "PRODUCT_COPY",
          input: { productName: copyName, category: copyCategory, cost: Number(copyCost) || 20 },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCopyOut(data);
    } catch {
      toast.error("Copy generation failed");
    } finally {
      setCopyLoading(false);
    }
  };

  const generateDmReplies = async () => {
    setDmLoading(true);
    try {
      const res = await fetch("/api/ai/studio", {
        method: "POST",
        headers: getAiHeaders(),
        body: JSON.stringify({
          task: "DM_REPLY",
          input: { customerMessage: dmInput, tone: dmTone },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDmOut(data);
    } catch {
      toast.error("Reply generation failed");
    } finally {
      setDmLoading(false);
    }
  };

  const generateCampaign = async () => {
    setCampLoading(true);
    try {
      const res = await fetch("/api/ai/studio", {
        method: "POST",
        headers: getAiHeaders(),
        body: JSON.stringify({
          task: "CAMPAIGN_BUILDER",
          input: { goal: campGoal, offer: campOffer },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCampOut(data);
    } catch {
      toast.error("Campaign generation failed");
    } finally {
      setCampLoading(false);
    }
  };

  const runSimulator = async () => {
    try {
      const res = await fetch("/api/ai/studio", {
        method: "POST",
        headers: getAiHeaders(),
        body: JSON.stringify({
          task: "PRICING_SIMULATOR",
          input: {
            unitCost: Number(simCost),
            sellPrice: Number(simPrice),
            shippingCost: Number(simShipping),
            adCpa: Number(simCpa),
            returnRatePct: Number(simReturn),
          },
        }),
      });
      const data = await res.json();
      if (res.ok) setSimOut(data);
    } catch {
      toast.error("Simulation failed");
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3.5">
          <NeuralOrb size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Sellora Neural Core AI
              </h1>
              <span className="rounded-full border border-jade/40 bg-jade/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-jade">
                Multi-Skill Agent
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5 sm:text-sm">
              Live database intelligence, profit leak auditing, viral copywriting, DM objection closing & 1-click store execution.
            </p>
          </div>
        </div>
      </div>

      {/* Spring-Animated Skill Switcher */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-surface/65 p-1.5 backdrop-blur-xl">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors",
                active ? "text-white" : "text-muted hover:text-ink"
              )}
            >
              {active && (
                <motion.span
                  layoutId="aiStudioTab"
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className="absolute inset-0 z-0 rounded-xl bg-brand-gradient shadow-jade-glow"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 1: AUTONOMOUS CO-PILOT */}
        {activeTab === "copilot" && (
          <motion.div
            key="copilot"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <SpotlightCard
              hoverLift={false}
              className="flex h-[min(640px,calc(100dvh-270px))] min-h-[400px] flex-col overflow-hidden border-jade/25"
            >
              <div
                ref={chatScrollRef}
                className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
              >
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn("flex flex-col gap-2.5", msg.role === "user" ? "items-end" : "items-start")}
                  >
                    <div
                      className={cn(
                        "max-w-3xl rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "bg-brand-gradient text-white font-semibold rounded-br-sm"
                          : "glass-panel border-white/10 text-ink rounded-bl-sm"
                      )}
                    >
                      {msg.role === "assistant" ? (
                        <RichAiText content={msg.content} />
                      ) : (
                        msg.content
                      )}
                    </div>

                    {msg.metrics && msg.metrics.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {msg.metrics.map((m, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-jade/25 bg-surface-elevated/90 px-3 py-1.5 text-xs"
                          >
                            <span className="text-muted mr-1.5">{m.label}:</span>
                            <span className="font-mono font-bold text-jade">{m.value}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                        {msg.actions.map((act) => {
                          const done = !!doneActions[act.id];
                          return (
                            <button
                              key={act.id}
                              disabled={done || executingId === act.id}
                              onClick={() => executeAgentAction(act.id, act.type, act.payload)}
                              className={cn(
                                "flex flex-col gap-1 rounded-xl border p-3 text-left transition-all",
                                done
                                  ? "border-emerald-400/35 bg-emerald-500/15"
                                  : "border-jade/35 bg-jade/10 hover:bg-jade/20"
                              )}
                            >
                              <div className="flex items-center gap-2 text-xs font-bold text-ink">
                                {done ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                ) : executingId === act.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-jade shrink-0" />
                                ) : (
                                  <Zap className="h-4 w-4 text-amberlux shrink-0" />
                                )}
                                <span>{act.label}</span>
                              </div>
                              <p className="text-[11px] text-muted">{act.description}</p>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {msg.followUps && msg.followUps.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {msg.followUps.map((f, idx) => (
                          <button
                            key={idx}
                            onClick={() => sendCopilot(f)}
                            className="rounded-full border border-white/10 bg-surface/75 px-3 py-1.5 text-xs text-muted hover:border-jade/40 hover:text-jade transition-colors"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs text-jade">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Querying live database & computing strategy...</span>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendCopilot();
                }}
                className="flex shrink-0 items-center gap-2.5 border-t border-white/10 bg-surface/90 p-3.5 sm:p-4"
              >
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask Sellora AI anything about your store, profit, stock, COD risk, or growth..."
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-canvas/85 px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
                />
                <MagneticButton
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="shrink-0 whitespace-nowrap"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Run AI</span>
                </MagneticButton>
              </form>
            </SpotlightCard>
          </motion.div>
        )}

        {/* TAB 2: PROFIT LEAK AUDITOR */}
        {activeTab === "audit" && (
          <motion.div
            key="audit"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-5"
          >
            {auditLoading || !auditData ? (
              <SpotlightCard className="p-12 text-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-jade" />
                <p className="mt-3 text-sm text-muted">
                  Scanning all orders, stock velocities, expenses, and COD risk profiles...
                </p>
              </SpotlightCard>
            ) : (
              <>
                <div className="grid gap-5 lg:grid-cols-12">
                  {/* Animated Health Gauge */}
                  <SpotlightCard className="lg:col-span-4 p-6">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="relative mx-auto h-36 w-36">
                      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                        <circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke="rgba(148,163,184,0.15)"
                          strokeWidth="10"
                        />
                        <motion.circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke="url(#healthGrad)"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={326.7}
                          initial={{ strokeDashoffset: 326.7 }}
                          animate={{
                            strokeDashoffset: 326.7 * (1 - auditData.healthScore / 100),
                          }}
                          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                        />
                        <defs>
                          <linearGradient id="healthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor={theme === "dark" ? "#B784F7" : "#0EA5E9"} />
                            <stop offset="100%" stopColor={theme === "dark" ? "#9B1C3A" : "#2563EB"} />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-4xl font-bold text-ink">
                          {auditData.healthScore}
                        </span>
                        <span className="font-mono text-xs font-bold text-jade">
                          GRADE {auditData.grade}
                        </span>
                      </div>
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-ink">
                      Store Health Score
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {auditData.executiveSummary}
                    </p>
                    <button
                      onClick={loadAudit}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-jade hover:underline"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Re-scan Live Data
                    </button>
                    </div>
                  </SpotlightCard>

                  {/* Detected Profit Leaks */}
                  <SpotlightCard hoverLift={false} className="lg:col-span-8 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-ink flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-coral" />
                        Detected Profit Leaks & 1-Click AI Fixes
                      </h3>
                      <span className="font-mono text-xs text-muted">
                        {auditData.profitLeaks.length} issues detected
                      </span>
                    </div>

                    <div className="space-y-3">
                      {auditData.profitLeaks.map((leak) => {
                        const fixed = !!doneActions[leak.id];
                        return (
                          <div
                            key={leak.id}
                            className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-canvas/65 p-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "rounded-md px-2 py-0.5 font-mono text-[10px] font-bold",
                                    leak.severity === "HIGH"
                                      ? "bg-coral/20 text-coral"
                                      : "bg-amberlux/20 text-amberlux"
                                  )}
                                >
                                  {leak.severity}
                                </span>
                                <span className="text-sm font-bold text-ink">{leak.title}</span>
                              </div>
                              <p className="text-xs text-muted">{leak.detail}</p>
                              <div className="font-mono text-[11px] text-amberlux">
                                Revenue / Margin Impact:{" "}
                                <strong>{formatMoney(leak.impactCents, auditData.currencySymbol)}</strong>
                              </div>
                            </div>
                            {leak.actionType && leak.actionPayload && (
                              <MagneticButton
                                size="sm"
                                variant={fixed ? "glass" : "aurora"}
                                disabled={fixed || executingId === leak.id}
                                onClick={() =>
                                  executeAgentAction(leak.id, leak.actionType!, leak.actionPayload!)
                                }
                              >
                                {fixed ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>Fixed</span>
                                  </>
                                ) : executingId === leak.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <Zap className="h-3.5 w-3.5" />
                                    <span>{leak.fixLabel}</span>
                                  </>
                                )}
                              </MagneticButton>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </SpotlightCard>
                </div>

                {/* Growth Playbook + Restock Queue */}
                <div className="grid gap-5 lg:grid-cols-12">
                  <SpotlightCard hoverLift={false} className="lg:col-span-6 p-6 space-y-3">
                    <h3 className="font-display text-base font-bold text-ink flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-jade" />
                      AI Growth Upside Playbook
                    </h3>
                    {auditData.growthPlaybook.map((g, i) => (
                      <div key={i} className="rounded-xl border border-jade/20 bg-jade/5 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-ink">{g.title}</span>
                          <span className="shrink-0 font-mono text-xs font-bold text-jade">
                            +{formatMoney(g.estimatedMonthlyUpsideCents, auditData.currencySymbol)}/mo
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted">{g.summary}</p>
                      </div>
                    ))}
                  </SpotlightCard>

                  <SpotlightCard hoverLift={false} className="lg:col-span-6 p-6 space-y-3">
                    <h3 className="font-display text-base font-bold text-ink">
                      Predictive Restock Forecast
                    </h3>
                    <div className="space-y-2">
                      {auditData.restockForecast.map((r) => (
                        <div
                          key={r.productId}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/60 px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-ink truncate">{r.name}</div>
                            <div className="font-mono text-[10px] text-muted">
                              {r.currentStock} left · ~{r.daysRemaining}d runway
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-bold text-jade">
                              Order +{r.suggestedReorderQty} pcs
                            </div>
                            <div className="text-[10px] text-muted">
                              Cost {formatMoney(r.restockCostCents, auditData.currencySymbol)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SpotlightCard>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* TAB 3: PRODUCT COPY & PRICING STUDIO */}
        {activeTab === "copy" && (
          <motion.div
            key="copy"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <SpotlightCard hoverLift={false} className="lg:col-span-5 p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-ink">
                AI Viral Product Launch Studio
              </h3>
              <p className="text-xs text-muted">
                Enter any new or existing product + unit cost. AI computes charm pricing, profit margins, luxury storefront copy, IG/TikTok captions, and video ad hooks.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-muted">Product Name</label>
                  <input
                    value={copyName}
                    onChange={(e) => setCopyName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-muted">Category</label>
                    <input
                      value={copyCategory}
                      onChange={(e) => setCopyCategory(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted">Unit Cost (৳)</label>
                    <input
                      type="number"
                      value={copyCost}
                      onChange={(e) => setCopyCost(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <MagneticButton onClick={generateCopy} disabled={copyLoading} className="w-full">
                {copyLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Generate Launch Kit & Pricing</span>
              </MagneticButton>
            </SpotlightCard>

            <SpotlightCard hoverLift={false} className="lg:col-span-7 p-6">
              {copyOut ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-jade/30 bg-jade/10 p-3">
                      <div className="text-[10px] text-muted">Recommended Price</div>
                      <div className="font-mono text-xl font-bold text-jade">
                        {formatMoney(copyOut.pricing.recommendedPriceCents, copyOut.pricing.currencySymbol)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-canvas/70 p-3">
                      <div className="text-[10px] text-muted">Anchor / Compare</div>
                      <div className="font-mono text-xl font-bold text-muted line-through">
                        {formatMoney(copyOut.pricing.anchorPriceCents, copyOut.pricing.currencySymbol)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-amberlux/30 bg-amberlux/10 p-3">
                      <div className="text-[10px] text-muted">Net Unit Margin</div>
                      <div className="font-mono text-xl font-bold text-amberlux">
                        {copyOut.pricing.netMarginPct}%
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-white/10 bg-canvas/65 p-3.5">
                      <div className="flex justify-between font-bold text-jade mb-1">
                        <span>Storefront Description</span>
                        <button onClick={() => copyText(copyOut.storefrontDescription)} className="text-muted hover:text-ink">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-ink leading-relaxed">{copyOut.storefrontDescription}</p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-canvas/65 p-3.5">
                      <div className="flex justify-between font-bold text-coral mb-1">
                        <span>Instagram / TikTok Viral Caption</span>
                        <button onClick={() => copyText(copyOut.instagramCaption)} className="text-muted hover:text-ink">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-ink leading-relaxed">{copyOut.instagramCaption}</p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-canvas/65 p-3.5">
                      <div className="font-bold text-orchid mb-1.5">3 Scroll-Stopping Video Ad Hooks</div>
                      <ul className="space-y-1 text-ink">
                        {copyOut.adHooks.map((h, idx) => (
                          <li key={idx}>• {h}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <MagneticButton
                      size="sm"
                      disabled={!!doneActions["launch-copy-prod"]}
                      onClick={() =>
                        executeAgentAction("launch-copy-prod", "CREATE_PRODUCT", {
                          name: copyOut.productName,
                          category: copyOut.category,
                          costCents: copyOut.pricing.costCents,
                          priceCents: copyOut.pricing.recommendedPriceCents,
                          description: copyOut.storefrontDescription,
                        })
                      }
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>
                        {doneActions["launch-copy-prod"]
                          ? "Added to Live Catalog!"
                          : "1-Click Add to Live Catalog"}
                      </span>
                    </MagneticButton>

                    <MagneticButton
                      size="sm"
                      variant="glass"
                      disabled={!!doneActions["save-copy-tpl"]}
                      onClick={() =>
                        executeAgentAction("save-copy-tpl", "CREATE_TEMPLATE", {
                          name: `Drop Pitch: ${copyOut.productName}`,
                          category: "VIP_PROMO",
                          body: copyOut.whatsappPitch,
                        })
                      }
                    >
                      <Zap className="h-4 w-4 text-amberlux" />
                      <span>Save WhatsApp Pitch</span>
                    </MagneticButton>
                  </div>
                </div>
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center text-xs text-muted">
                  <Sparkles className="h-8 w-8 text-jade/50 mb-3" />
                  <p>Click <strong>Generate Launch Kit & Pricing</strong> to produce conversion-engineered pricing, descriptions, viral captions, and hooks.</p>
                </div>
              )}
            </SpotlightCard>
          </motion.div>
        )}

        {/* TAB 4: DM OBJECTION CLOSER */}
        {activeTab === "dm-closer" && (
          <motion.div
            key="dm-closer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            <SpotlightCard hoverLift={false} className="lg:col-span-5 p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-ink">
                AI DM Objection Crusher
              </h3>
              <p className="text-xs text-muted">
                Paste any hesitant buyer DM. AI checks your live inventory, shipping rate, and storefront URL to craft 3 closing replies.
              </p>

              <textarea
                rows={4}
                value={dmInput}
                onChange={(e) => setDmInput(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-canvas/80 p-3.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                placeholder="Paste customer message..."
              />

              <div className="flex gap-2">
                {(["LUXURY", "FRIENDLY", "CLOSER"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setDmTone(t)}
                    className={cn(
                      "flex-1 rounded-xl border py-2 text-xs font-bold transition-all",
                      dmTone === t
                        ? "border-jade/50 bg-jade/15 text-jade"
                        : "border-white/10 bg-surface/60 text-muted"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <MagneticButton onClick={generateDmReplies} disabled={dmLoading} className="w-full">
                {dmLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareHeart className="h-4 w-4" />}
                <span>Craft 3 Closing Replies</span>
              </MagneticButton>
            </SpotlightCard>

            <SpotlightCard hoverLift={false} className="lg:col-span-7 p-6 space-y-4">
              {dmOut ? (
                <>
                  <div className="rounded-xl border border-amberlux/30 bg-amberlux/10 p-3.5 text-xs text-amberlux">
                    <strong>Sales Psychology Tip:</strong> {dmOut.closingTip}
                  </div>
                  <div className="space-y-3">
                    {dmOut.replies.map((r, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-white/10 bg-canvas/65 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xs font-bold text-jade">
                            Option {i + 1}: {r.label}
                          </span>
                          <button
                            onClick={() => copyText(r.text)}
                            className="inline-flex items-center gap-1 rounded-lg border border-jade/30 bg-jade/10 px-2.5 py-1 text-[11px] font-semibold text-jade hover:bg-jade/20"
                          >
                            <Copy className="h-3 w-3" /> Copy Reply
                          </button>
                        </div>
                        <p className="text-sm text-ink leading-relaxed">{r.text}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-xs text-muted">
                  <MessageSquareHeart className="h-8 w-8 text-coral/50 mb-3" />
                  <p>Paste a buyer objection and click <strong>Craft 3 Closing Replies</strong>.</p>
                </div>
              )}
            </SpotlightCard>
          </motion.div>
        )}

        {/* TAB 5: CAMPAIGN BUILDER + UNIT ECONOMICS SIMULATOR */}
        {activeTab === "growth" && (
          <motion.div
            key="growth"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-5 lg:grid-cols-12"
          >
            {/* Campaign Generator */}
            <SpotlightCard hoverLift={false} className="lg:col-span-6 p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-ink flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-coral" />
                Multi-Channel Campaign Builder
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted">Target Segment</label>
                  <select
                    value={campGoal}
                    onChange={(e) => setCampGoal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-xs text-ink"
                  >
                    <option value="VIP_PROMO" className="bg-surface">VIP Repeat Buyers</option>
                    <option value="FLASH_SALE" className="bg-surface">48H Flash Drop</option>
                    <option value="ABANDONED" className="bg-surface">DM Inquiry Recovery</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted">Offer Hook</label>
                  <input
                    value={campOffer}
                    onChange={(e) => setCampOffer(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-xs text-ink"
                  />
                </div>
              </div>

              <MagneticButton onClick={generateCampaign} disabled={campLoading} className="w-full" size="sm">
                {campLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Build Full Social Campaign</span>
              </MagneticButton>

              {campOut && (
                <div className="space-y-3 text-xs pt-2">
                  <div className="rounded-xl border border-jade/25 bg-canvas/70 p-3.5">
                    <div className="flex justify-between font-bold text-jade mb-1">
                      <span>WhatsApp Broadcast ({campOut.audienceCount} contacts)</span>
                      <button onClick={() => copyText(campOut.whatsappBroadcast)}>
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-ink leading-relaxed">{campOut.whatsappBroadcast}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-canvas/70 p-3.5 space-y-1">
                    <div className="font-bold text-coral">Instagram 3-Slide Story Sequence</div>
                    {campOut.instagramStorySlides.map((s, idx) => (
                      <p key={idx} className="text-muted">{s}</p>
                    ))}
                  </div>
                  <MagneticButton
                    size="sm"
                    variant="glass"
                    disabled={!!doneActions["save-camp"]}
                    onClick={() =>
                      executeAgentAction("save-camp", "CREATE_TEMPLATE", {
                        name: campOut.campaignName,
                        category: "VIP_PROMO",
                        body: campOut.whatsappBroadcast,
                      })
                    }
                  >
                    <Zap className="h-3.5 w-3.5 text-amberlux" />
                    <span>{doneActions["save-camp"] ? "Saved to Automations!" : "Save to Automations"}</span>
                  </MagneticButton>
                </div>
              )}
            </SpotlightCard>

            {/* Unit Economics & Scale Simulator */}
            <SpotlightCard hoverLift={false} className="lg:col-span-6 p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-ink flex items-center gap-2">
                <Calculator className="h-5 w-5 text-jade" />
                AI Unit Economics & Scale Simulator
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="text-muted">Cost (৳)</label>
                  <input value={simCost} onChange={(e) => setSimCost(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-white/10 bg-canvas/80 px-2.5 py-2 text-ink" />
                </div>
                <div>
                  <label className="text-muted">Retail Price (৳)</label>
                  <input value={simPrice} onChange={(e) => setSimPrice(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-white/10 bg-canvas/80 px-2.5 py-2 text-ink" />
                </div>
                <div>
                  <label className="text-muted">Shipping (৳)</label>
                  <input value={simShipping} onChange={(e) => setSimShipping(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-white/10 bg-canvas/80 px-2.5 py-2 text-ink" />
                </div>
                <div>
                  <label className="text-muted">Ad CPA (৳)</label>
                  <input value={simCpa} onChange={(e) => setSimCpa(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-white/10 bg-canvas/80 px-2.5 py-2 text-ink" />
                </div>
                <div>
                  <label className="text-muted">COD Return %</label>
                  <input value={simReturn} onChange={(e) => setSimReturn(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-white/10 bg-canvas/80 px-2.5 py-2 text-ink" />
                </div>
                <div className="flex items-end">
                  <MagneticButton onClick={runSimulator} size="sm" variant="coral" className="w-full">
                    Simulate
                  </MagneticButton>
                </div>
              </div>

              {simOut && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl border border-jade/30 bg-jade/10 p-2.5">
                      <div className="text-[10px] text-muted">Net / Order</div>
                      <div className="font-mono text-base font-bold text-jade">
                        {formatMoney(simOut.unitEconomics.expectedNetPerOrderCents, simOut.currencySymbol)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-amberlux/30 bg-amberlux/10 p-2.5">
                      <div className="text-[10px] text-muted">Breakeven ROAS</div>
                      <div className="font-mono text-base font-bold text-amberlux">
                        {simOut.unitEconomics.breakevenRoas}x
                      </div>
                    </div>
                    <div className="rounded-xl border border-orchid/30 bg-orchid/10 p-2.5">
                      <div className="text-[10px] text-muted">2-Pack Net</div>
                      <div className="font-mono text-base font-bold text-orchid">
                        {formatMoney(simOut.unitEconomics.bundleNetProfitCents, simOut.currencySymbol)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {simOut.projections.map((p) => (
                      <div key={p.monthlyOrders} className="rounded-xl border border-white/10 bg-canvas/70 p-2.5">
                        <div className="font-mono text-[10px] text-muted">{p.monthlyOrders} ord/mo</div>
                        <div className="font-mono text-sm font-bold text-ink mt-0.5">
                          {formatMoney(p.monthlyNetProfitCents, simOut.currencySymbol)}
                        </div>
                        <div className="text-[10px] text-jade">Net Profit</div>
                      </div>
                    ))}
                  </div>

                  <p className="rounded-xl border border-white/10 bg-surface/70 p-3 text-xs leading-relaxed text-muted">
                    <strong className="text-ink">AI Verdict:</strong> {simOut.aiVerdict}
                  </p>
                </div>
              )}
            </SpotlightCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
