"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/format";

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <motion.div
        whileHover={{ rotate: 8, scale: 1.07 }}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-jade/25 via-cyan-500/20 to-coral/25 border border-jade/40 shadow-jade-glow"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="nuvioGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#14F1C9" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#FF6B4A" />
            </linearGradient>
          </defs>
          <path
            d="M4.5 18.5V6.2C4.5 5.2 5.65 4.65 6.42 5.28L17.58 14.32C18.35 14.95 19.5 14.4 19.5 13.4V5.5"
            stroke="url(#nuvioGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.5" cy="18" r="2.2" fill="#FFB84D" />
        </svg>
      </motion.div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Nuvio
            </span>
            <span className="rounded-md bg-jade/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-jade border border-jade/30">
              OS
            </span>
          </div>
          <span className="text-[10px] font-medium tracking-wider uppercase text-muted mt-0.5">
            Commerce AI
          </span>
        </div>
      )}
    </div>
  );
}
