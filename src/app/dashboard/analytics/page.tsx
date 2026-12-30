"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  TrendingUp,
  Plus,
  Trash2,
  Download,
  Loader2,
  Megaphone,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import {
  SpotlightCard,
  MagneticButton,
  AnimatedNumber,
} from "@/components/ui/motion-primitives";
import { useTheme } from "@/components/providers";
import { formatMoney } from "@/lib/format";

interface ExpenseRecord {
  id: string;
  title: string;
  category: string;
  amountCents: number;
  date: string;
  notes: string;
}

export default function AnalyticsPage() {
  const { theme } = useTheme();
  const [sym, setSym] = useState("৳");
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<{
    grossRevenueCents: number;
    grossProfitCents: number;
    totalExpensesCents: number;
    adSpendCents: number;
    netProfitCents: number;
    roas: number;
  } | null>(null);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("ADS");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, expRes] = await Promise.all([
        fetch("/api/dashboard?range=30"),
        fetch("/api/expenses"),
      ]);
      const dash = await dashRes.json();
      const exp = await expRes.json();
      if (dash.workspace) setSym(dash.workspace.currencySymbol || "৳");
      if (dash.kpis) setKpis(dash.kpis);
      if (exp.expenses) setExpenses(exp.expenses);
    } catch {
      toast.error("Failed to load profit ledger");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !num || num <= 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          amountCents: Math.round(num * 100),
        }),
      });
      if (!res.ok) throw new Error();
      setTitle("");
      setAmount("");
      toast.success("Expense logged — net profit & ROAS updated!");
      load();
    } catch {
      toast.error("Failed to add expense");
    } finally {
      setSaving(false);
    }
  };

  const deleteExpense = async (id: string) => {
    await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    toast.success("Expense removed");
    load();
  };

  const exportCsv = () => {
    const rows = [
      ["Date", "Title", "Category", "Amount"],
      ...expenses.map((e) => [
        new Date(e.date).toISOString().slice(0, 10),
        `"${e.title.replace(/"/g, '""')}"`,
        e.category,
        (e.amountCents / 100).toFixed(2),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mahmudul-hasan-pulok-profit-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV financial report exported!");
  };

  // Group expenses by category for chart
  const catTotals = new Map<string, number>();
  for (const e of expenses) {
    catTotals.set(e.category, (catTotals.get(e.category) || 0) + e.amountCents / 100);
  }
  const expenseChartData = Array.from(catTotals.entries()).map(([cat, total]) => ({
    category: cat,
    amount: Math.round(total),
  }));

  if (loading && !kpis) {
    return (
      <div className="flex py-20 justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-jade" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            True Net Profit, Expenses & ROAS Ledger
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            Track ad spend, packaging, and return courier costs against real delivered gross profit.
          </p>
        </div>

        <MagneticButton size="sm" variant="glass" onClick={exportCsv}>
          <Download className="h-4 w-4 text-jade" />
          <span>Export CSV Report</span>
        </MagneticButton>
      </div>

      {kpis && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SpotlightCard className="p-5" glowColor="rgba(20,241,201,0.22)">
            <div className="text-xs text-muted flex items-center justify-between">
              <span>True Net Profit (30D)</span>
              <span className="font-mono text-sm font-bold text-jade">{sym}</span>
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-jade">
              <AnimatedNumber value={Math.round(kpis.netProfitCents / 100)} prefix={sym} />
            </div>
            <div className="mt-1 text-[11px] text-muted">
              Gross Product Profit: {formatMoney(kpis.grossProfitCents, sym)}
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-5" glowColor="rgba(255,184,77,0.22)">
            <div className="text-xs text-muted flex items-center justify-between">
              <span>Blended Ad ROAS</span>
              <TrendingUp className="h-4 w-4 text-amberlux" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-amberlux">
              <AnimatedNumber value={kpis.roas} decimals={2} suffix="x" />
            </div>
            <div className="mt-1 text-[11px] text-muted">
              Ad Spend: {formatMoney(kpis.adSpendCents, sym)}
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-5" glowColor="rgba(255,107,74,0.22)">
            <div className="text-xs text-muted flex items-center justify-between">
              <span>Total Operating Expenses</span>
              <Megaphone className="h-4 w-4 text-coral" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-coral">
              <AnimatedNumber value={Math.round(kpis.totalExpensesCents / 100)} prefix={sym} />
            </div>
            <div className="mt-1 text-[11px] text-muted">{expenses.length} logged entries</div>
          </SpotlightCard>

          <SpotlightCard className="p-5">
            <div className="text-xs text-muted">Net Profit Margin</div>
            <div className="mt-2 font-display text-3xl font-bold text-ink">
              <AnimatedNumber
                value={
                  kpis.grossRevenueCents > 0
                    ? Math.round((kpis.netProfitCents / kpis.grossRevenueCents) * 100)
                    : 0
                }
                suffix="%"
              />
            </div>
            <div className="mt-1 text-[11px] text-muted">
              On {formatMoney(kpis.grossRevenueCents, sym)} revenue
            </div>
          </SpotlightCard>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Expense Breakdown Chart */}
        <SpotlightCard hoverLift={false} className="lg:col-span-7 p-6">
          <h2 className="font-display text-base font-bold text-ink mb-4">
            Expense Allocation by Category
          </h2>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === "dark" ? "rgba(183,132,247,0.12)" : "rgba(14,165,233,0.16)"}
                  vertical={false}
                />
                <XAxis
                  dataKey="category"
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
                        ? "1px solid rgba(183, 132, 247, 0.35)"
                        : "1px solid rgba(14, 165, 233, 0.3)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: theme === "dark" ? "#FCFAFF" : "#0C1B33",
                  }}
                />
                <Bar dataKey="amount" fill={theme === "dark" ? "#9B1C3A" : "#0284C7"} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        {/* Log New Expense */}
        <SpotlightCard hoverLift={false} className="lg:col-span-5 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-ink">Log Ad Spend or Cost</h2>
          <form onSubmit={addExpense} className="space-y-3 text-xs">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Instagram Reels Ad Campaign"
              className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
              >
                <option value="ADS" className="bg-surface">Ads / Marketing</option>
                <option value="PACKAGING" className="bg-surface">Packaging</option>
                <option value="COURIER" className="bg-surface">Courier Loss</option>
                <option value="SOFTWARE" className="bg-surface">Software</option>
                <option value="STAFF" className="bg-surface">Staff / Ops</option>
                <option value="OTHER" className="bg-surface">Other</option>
              </select>
              <input
                required
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Amount (${sym})`}
                className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 font-mono text-ink"
              />
            </div>
            <MagneticButton type="submit" disabled={saving} className="w-full" size="sm">
              <Plus className="h-4 w-4" /> Log Expense
            </MagneticButton>
          </form>

          <div className="max-h-56 overflow-y-auto space-y-2 border-t border-white/10 pt-3">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/60 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-ink truncate">{exp.title}</div>
                  <div className="font-mono text-[10px] text-muted">
                    {exp.category} · {new Date(exp.date).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-bold text-coral">
                    -{formatMoney(exp.amountCents, sym)}
                  </span>
                  <button
                    onClick={() => deleteExpense(exp.id)}
                    className="text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
