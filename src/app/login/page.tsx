"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Sparkles, Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/brand-logo";
import { AuroraBackdrop, SpotlightCard, MagneticButton } from "@/components/ui/motion-primitives";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@nuvio.app");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemo = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo: true }),
      });
      if (!res.ok) throw new Error("Demo login unavailable");
      toast.success("Entered Mahmudul Hasan Pulok Workspace!");
      router.push("/dashboard");
    } catch {
      toast.error("Could not start demo session");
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
            Sign in to your Command Center
          </h1>
          <p className="text-xs text-muted">
            Manage DM orders, AI workflows, inventory, and net profit in one place.
          </p>
        </div>

        <SpotlightCard hoverLift={false} className="p-6 sm:p-7 border-jade/25">
          <MagneticButton
            type="button"
            variant="coral"
            onClick={handleInstantDemo}
            disabled={loading}
            className="w-full mb-5"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>1-Click Live Demo (Mahmudul Hasan Pulok)</span>
          </MagneticButton>

          <div className="relative my-5 flex items-center justify-center">
            <div className="h-px w-full bg-white/10" />
            <span className="absolute bg-surface px-3 text-[11px] text-muted">
              or sign in with email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted">Work Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                  placeholder="founder@brand.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-jade/50 focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <MagneticButton type="submit" disabled={loading} className="w-full mt-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            New to Mahmudul Hasan Pulok OS?{" "}
            <Link href="/signup" className="font-semibold text-jade hover:underline">
              Create your store free
            </Link>
          </p>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}
