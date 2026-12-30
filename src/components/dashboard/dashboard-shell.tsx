"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  BrainCircuit,
  MessageSquarePlus,
  ShoppingBag,
  Package,
  Users,
  BarChart3,
  Send,
  Cloud,
  Settings,
  Store,
  Search,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Copy,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/brand-logo";
import { AuroraBackdrop } from "@/components/ui/motion-primitives";
import { FloatingAiDock } from "@/components/ai/floating-ai-dock";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { InstallAppButton } from "@/components/ui/install-app-button";
import { cn } from "@/lib/format";

interface ShellProps {
  user: { id: string; email: string; name: string; role: string };
  workspace: {
    id: string;
    name: string;
    slug: string;
    currency: string;
    currencySymbol: string;
    plan: string;
  };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Command Center", icon: LayoutDashboard },
  { href: "/dashboard/ai-copilot", label: "Neural AI Core", icon: BrainCircuit, badge: "6-in-1" },
  { href: "/dashboard/ai-parser", label: "AI Chat-to-Order", icon: MessageSquarePlus, badge: "AI" },
  { href: "/dashboard/orders", label: "Orders Pipeline", icon: ShoppingBag },
  { href: "/dashboard/products", label: "Inventory & SKUs", icon: Package },
  { href: "/dashboard/customers", label: "CRM & Risk Shield", icon: Users },
  { href: "/dashboard/analytics", label: "Profit & ROAS", icon: BarChart3 },
  { href: "/dashboard/automations", label: "DM Automations", icon: Send },
  { href: "/dashboard/cloud", label: "Cloud Vault", icon: Cloud, badge: "25GB" },
  { href: "/dashboard/settings", label: "Store & Billing", icon: Settings },
];

const MOBILE_TABS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/ai-copilot", label: "AI Core", icon: BrainCircuit },
  { href: "/dashboard/ai-parser", label: "Parse DM", icon: MessageSquarePlus },
  { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
  { href: "/dashboard/products", label: "Stock", icon: Package },
];

export function DashboardShell({ user, workspace, children }: ShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out safely");
    router.push("/login");
  };

  const copyStoreLink = () => {
    const url = `${window.location.origin}/s/${workspace.slug}`;
    navigator.clipboard.writeText(url);
    toast.success("Mini-storefront URL copied! Paste it in your IG/TikTok bio.");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-muted hover:text-ink lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Store Switcher Pill */}
        <div className="rounded-2xl border border-jade/25 bg-gradient-to-br from-jade/10 via-surface/70 to-coral/10 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold text-ink">
                {workspace.name}
              </div>
              <div className="font-mono text-[10px] text-muted truncate">
                /s/{workspace.slug}
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-jade/20 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-jade border border-jade/30">
              {workspace.plan}
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <Link
              href={`/s/${workspace.slug}`}
              target="_blank"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-canvas/70 px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:border-jade/40 hover:text-jade transition-colors"
            >
              <Store className="h-3 w-3 text-jade" />
              <span>Open Shop</span>
              <ExternalLink className="h-2.5 w-2.5 opacity-70" />
            </Link>
            <button
              onClick={copyStoreLink}
              title="Copy Storefront Link"
              className="flex h-7 w-7 items-center justify-center rounded-xl border border-white/10 bg-canvas/70 text-muted hover:border-jade/40 hover:text-jade transition-colors"
            >
              <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "text-jade font-semibold" : "text-muted hover:text-ink"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 z-0 rounded-xl border border-jade/30 bg-jade/12 shadow-[inset_0_1px_0_0_rgba(20,241,201,0.2)]"
                  />
                )}
                <div className="relative z-10 flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-transform group-hover:scale-110",
                      active ? "text-jade" : "text-muted group-hover:text-ink"
                    )}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="relative z-10 rounded-md bg-gradient-to-r from-jade/25 to-coral/25 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-jade border border-jade/30">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Cloud Status + Install + User Card */}
      <div className="mt-5 space-y-2.5 border-t border-white/10 pt-3">
        <Link
          href="/dashboard/cloud"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/65 px-3 py-2 text-[11px] hover:border-jade/40 transition-colors"
        >
          <span className="flex items-center gap-2 font-semibold text-ink">
            <span className="h-2 w-2 rounded-full bg-jade animate-pulse" />
            DB & Cloud Synced
          </span>
          <span className="font-mono text-[10px] text-jade">25 GB</span>
        </Link>

        <InstallAppButton variant="full" />

        <div className="flex items-center justify-between gap-2 rounded-xl bg-surface/60 p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-gradient font-display text-xs font-bold text-white">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-ink">{user.name}</div>
              <div className="truncate text-[10px] text-muted">{user.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="rounded-lg p-1.5 text-muted hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen">
      <AuroraBackdrop subtle />

      {/* Desktop Sidebar */}
      <aside className="hidden w-[272px] shrink-0 border-r border-white/10 bg-canvas/80 backdrop-blur-2xl lg:block sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 border-r border-white/10 bg-canvas/95 backdrop-blur-2xl overflow-y-auto"
            >
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar — Animated Logo Always Visible Top-Left on Tablet/Mobile */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-3 border-b border-white/10 bg-canvas/80 px-3 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open Navigation Menu"
              className="rounded-xl glass-panel p-2 text-muted hover:text-ink lg:hidden shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href="/dashboard" className="lg:hidden shrink-0">
              <BrandLogo compact />
            </Link>

            <button
              onClick={() => setCmdOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-surface/70 px-3 py-2 text-xs text-muted hover:border-jade/40 hover:text-ink transition-colors w-32 sm:w-56 md:w-72"
            >
              <Search className="h-3.5 w-3.5 text-jade shrink-0" />
              <span className="truncate flex-1 text-left">Search or AI...</span>
              <kbd className="hidden sm:inline-block rounded border border-white/15 bg-canvas px-1.5 py-0.5 font-mono text-[10px]">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <InstallAppButton variant="compact" className="hidden sm:inline-flex" />

            <Link
              href="/dashboard/ai-parser"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl btn-aurora px-3.5 py-2 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Parse DM</span>
            </Link>

            <PaletteSwitcher />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-3.5 pt-3.5 pb-40 sm:px-6 sm:pt-6 sm:pb-40 md:pb-28 lg:px-7 lg:pt-7 lg:pb-28">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation Dock (phones only — zero tablet/desktop overlap) */}
      <nav className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-canvas/92 px-2 py-2 backdrop-blur-2xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {MOBILE_TABS.map((t) => {
            const Icon = t.icon;
            const active =
              t.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors",
                  active ? "text-jade" : "text-muted hover:text-ink"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobileBottomTab"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 z-0 rounded-xl bg-jade/12 border border-jade/30"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{t.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        storeSlug={workspace.slug}
      />
      <FloatingAiDock />
    </div>
  );
}
