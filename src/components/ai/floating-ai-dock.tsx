"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  Zap,
  CheckCircle2,
  ArrowUpRight,
  Cpu,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { usePathname } from "next/navigation";
import { NeuralOrb } from "@/components/ui/motion-primitives";
import { RichAiText } from "@/components/ui/rich-text";
import { cn } from "@/lib/format";
import type { AiExecutableAction, AiMetricChip } from "@/lib/ai-brain";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  engine?: string;
  metrics?: AiMetricChip[];
  actions?: AiExecutableAction[];
  followUps?: string[];
}

const QUICK_PROMPTS = [
  "Give me today's CEO briefing",
  "Where is my biggest profit leak?",
  "Which products need restocking?",
  "Who are my high-risk COD buyers?",
];

export function FloatingAiDock() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [doneActions, setDoneActions] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "I am **Sellora Neural Core AI** — connected live to your orders, inventory, CRM risk shield, expenses, and ROAS. Ask me anything or execute 1-click store actions below!",
      engine: "nuvio-neural-core",
      followUps: QUICK_PROMPTS,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendPrompt = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const customKey = window.localStorage.getItem("nuvio_gemini_key") || "";
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { "x-gemini-key": customKey } : {}),
        },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI unavailable");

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
      toast.error(err instanceof Error ? err.message : "AI Co-Pilot error");
    } finally {
      setLoading(false);
    }
  };

  const executeAction = async (action: AiExecutableAction) => {
    if (executingId) return;
    setExecutingId(action.id);
    try {
      const res = await fetch("/api/ai/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: action.type, payload: action.payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setDoneActions((prev) => ({ ...prev, [action.id]: true }));
      toast.success(data.summary || "AI action executed!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not execute action");
    } finally {
      setExecutingId(null);
    }
  };

  if (pathname?.startsWith("/dashboard/ai-copilot")) {
    return null;
  }

  return (
    <div className="no-print fixed bottom-20 right-3 z-50 md:bottom-5 md:right-5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="glass-strong mb-4 flex h-[min(560px,calc(100dvh-140px))] w-[92vw] max-w-[430px] flex-col overflow-hidden rounded-3xl border border-jade/30 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.8)]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3.5 bg-gradient-to-r from-jade/10 via-transparent to-coral/10">
              <div className="flex items-center gap-2.5">
                <NeuralOrb size="sm" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-ink">
                      Sellora Neural Core
                    </span>
                    <span className="rounded-full bg-jade/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-jade border border-jade/30">
                      LIVE DB
                    </span>
                  </div>
                  <p className="text-[11px] text-muted">Multi-Skill Commerce AI Agent</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  href="/dashboard/ai-copilot"
                  onClick={() => setOpen(false)}
                  title="Open Full AI Command Center"
                  className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-jade transition-colors"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex flex-col gap-2",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                      msg.role === "user"
                        ? "bg-brand-gradient text-white font-semibold rounded-br-sm"
                        : "glass-panel text-ink rounded-bl-sm border-white/10"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <RichAiText content={msg.content} />
                    ) : (
                      msg.content
                    )}
                  </div>

                  {msg.metrics && msg.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.metrics.map((metric, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-white/10 bg-surface-elevated/90 px-2 py-1 text-[10px]"
                        >
                          <span className="text-muted mr-1">{metric.label}:</span>
                          <span className="font-mono font-bold text-jade">{metric.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="w-full space-y-1.5">
                      {msg.actions.map((act) => {
                        const completed = !!doneActions[act.id];
                        if (pathname?.startsWith("/dashboard/ai-copilot")) {
    return null;
  }

  return (
                          <button
                            key={act.id}
                            disabled={completed || executingId === act.id}
                            onClick={() => executeAction(act)}
                            className={cn(
                              "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[11px] transition-all",
                              completed
                                ? "border-emerald-600/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
                                : "border-jade/30 bg-jade/10 text-ink hover:bg-jade/20"
                            )}
                          >
                            <div className="flex items-center gap-2">
                              {completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              ) : executingId === act.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-jade shrink-0" />
                              ) : (
                                <Zap className="h-3.5 w-3.5 text-amberlux shrink-0" />
                              )}
                              <span className="font-semibold">{act.label}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {msg.followUps && msg.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.followUps.map((f, i) => (
                        <button
                          key={i}
                          onClick={() => sendPrompt(f)}
                          className="rounded-full border border-white/10 bg-surface/70 px-2.5 py-1 text-[10px] text-muted hover:border-jade/40 hover:text-jade transition-colors"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-jade px-2">
                  <Cpu className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing live store telemetry...</span>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt();
              }}
              className="flex shrink-0 items-center gap-2 border-t border-white/10 p-3 bg-surface/60"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI to analyze, write, or execute..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-canvas/70 px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-xl btn-aurora disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-2.5 rounded-full border border-jade/40 bg-surface-elevated/90 px-4 py-2.5 backdrop-blur-xl shadow-jade-glow"
      >
        <NeuralOrb size="sm" pulsing={!open} />
        <div className="text-left pr-1">
          <div className="flex items-center gap-1 text-xs font-bold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-jade" />
            <span>Sellora AI</span>
          </div>
          <div className="text-[10px] font-mono text-muted">Alt+A</div>
        </div>
      </motion.button>
    </div>
  );
}
