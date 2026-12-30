"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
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
  CornerDownLeft,
} from "lucide-react";

interface CommandItem {
  label: string;
  hint: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string;
}

export function CommandPalette({
  open,
  onClose,
  storeSlug,
}: {
  open: boolean;
  onClose: () => void;
  storeSlug?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const commands: CommandItem[] = [
    {
      label: "Command Dashboard",
      hint: "KPIs, Revenue & Activity",
      href: "/dashboard",
      icon: LayoutDashboard,
      keywords: "home overview metrics profit",
    },
    {
      label: "Sellora Neural Core AI Studio",
      hint: "6-in-1 Co-Pilot, Auditor, Copy & DM Closer",
      href: "/dashboard/ai-copilot",
      icon: BrainCircuit,
      keywords: "ai copilot audit copy reply campaign pricing agent",
    },
    {
      label: "AI Chat-to-Order Extractor",
      hint: "Paste WhatsApp/IG/TikTok DM → Instant Order",
      href: "/dashboard/ai-parser",
      icon: MessageSquarePlus,
      keywords: "parse dm whatsapp instagram tiktok message extract",
    },
    {
      label: "Orders Pipeline (Kanban & Table)",
      hint: "Manage fulfillment, tracking & invoices",
      href: "/dashboard/orders",
      icon: ShoppingBag,
      keywords: "orders kanban ship pack invoice",
    },
    {
      label: "Inventory & Product Catalog",
      hint: "SKUs, stock levels & profit margins",
      href: "/dashboard/products",
      icon: Package,
      keywords: "products stock inventory sku margin",
    },
    {
      label: "Customer CRM & COD Risk Shield",
      hint: "VIP buyers & return risk scoring",
      href: "/dashboard/customers",
      icon: Users,
      keywords: "customers crm vip risk cod fraud",
    },
    {
      label: "Net Profit, Expenses & ROAS",
      hint: "Ad spend, COGS & real profit ledger",
      href: "/dashboard/analytics",
      icon: BarChart3,
      keywords: "analytics profit expenses ads roas csv",
    },
    {
      label: "WhatsApp & DM Automations",
      hint: "Dynamic message templates & broadcasts",
      href: "/dashboard/automations",
      icon: Send,
      keywords: "templates whatsapp broadcast message automation",
    },
    {
      label: "Cloud Vault & Team Users",
      hint: "25 GB Free Cloud Storage, backups & staff logins",
      href: "/dashboard/cloud",
      icon: Cloud,
      keywords: "cloud storage backup upload team users staff",
    },
    {
      label: "Store & Plan Settings",
      hint: "Branding, currency, Gemini AI key & billing",
      href: "/dashboard/settings",
      icon: Settings,
      keywords: "settings plan billing currency api key",
    },
    ...(storeSlug
      ? [
          {
            label: "Open Live Mini-Storefront",
            hint: `/s/${storeSlug}`,
            href: `/s/${storeSlug}`,
            icon: Store,
            keywords: "storefront shop public checkout link",
          },
        ]
      : []),
  ];

  const filtered = commands.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.hint.toLowerCase().includes(query.toLowerCase()) ||
      c.keywords.includes(query.toLowerCase())
  );

  const navigate = (href: string) => {
    onClose();
    setQuery("");
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[14vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-xl overflow-hidden rounded-2xl border border-jade/30 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-jade" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filtered[0]) {
                    navigate(filtered[0].href);
                  }
                }}
                placeholder="Jump to AI Co-Pilot, Orders, Inventory, Analytics..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <kbd className="rounded-md border border-white/15 bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    onClick={() => navigate(item.href)}
                    className="group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-jade/12 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-surface-elevated text-jade group-hover:border-jade/40">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-ink">{item.label}</div>
                        <div className="text-[11px] text-muted">{item.hint}</div>
                      </div>
                    </div>
                    <CornerDownLeft className="h-3.5 w-3.5 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="py-8 text-center text-xs text-muted">
                  No matching modules found.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
