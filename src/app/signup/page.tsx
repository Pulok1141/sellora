"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Mail, Lock, Store, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/brand-logo";
import { AuroraBackdrop, SpotlightCard, MagneticButton } from "@/components/ui/motion-primitives";
import { CURRENCIES } from "@/lib/format";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currency, setCurrency] = useState("BDT");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, storeName, email, password, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      toast.success(`Store "${data.workspace.name}" created! Welcome to Mahmudul Hasan Pulok OS.`);
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create store");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16">
      <AuroraBackdrop />
      <div className="fixed left-4 top-4 z-40 sm:left-8 sm:top-6">
        <Link href="/">
          <BrandLogo />
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-3">
          <Link href="/">
            <BrandLogo />
          </Link>
          <h1 className="font-display text-2xl font-bold text-ink">
            Launch Your AI Commerce Store
          </h1>
          <p className="text-xs text-muted">
            Get your AI DM parser, inventory engine, invoices, and instant mini-storefront in 30 seconds.
          </p>
        </div>

        <SpotlightCard hoverLift={false} className="p-6 sm:p-7 border-jade/25">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted">Your Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-white/10 bg-canvas/80 py-2.5 pl-9 pr-3 text-sm text-ink focus:border-jade/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-surface text-ink">
                      {c.symbol} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted">Brand / Store Name</label>
              <div className="relative">
                <Store className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
                <input
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Solstice Apparel"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@solstice.co"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted">Password (min 6 chars)</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                />
              </div>
            </div>

            <MagneticButton type="submit" disabled={loading} className="w-full mt-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>Launch Store Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            Already have a store?{" "}
            <Link href="/login" className="font-semibold text-jade hover:underline">
              Sign in
            </Link>
          </p>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}
