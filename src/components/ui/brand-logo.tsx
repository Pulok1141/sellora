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
    <div className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      <motion.div
        whileHover={{ rotate: 10, scale: 1.09 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#9333EA]/30 via-[#0B0512] to-[#9F1239]/40 border border-white/25 shadow-jade-glow overflow-hidden"
      >
        {/* Rotating subtle orbital royal sheen */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute -inset-[2px] rounded-xl opacity-55"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(183,132,247,0.85) 90deg, rgba(255,255,255,0.92) 140deg, rgba(155,28,58,0.9) 210deg, transparent 360deg)",
          }}
        />
        <div className="absolute inset-[1.5px] rounded-[10px] bg-[#0B0514]" />

        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative z-10"
        >
          <defs>
            <linearGradient
              id="nuvioRoyalGrad"
              x1="2"
              y1="2"
              x2="22"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#B784F7" />
              <stop offset="100%" stopColor="#9B1C3A" />
            </linearGradient>
          </defs>
          <motion.path
            d="M4.5 18.5V6.2C4.5 5.2 5.65 4.65 6.42 5.28L17.58 14.32C18.35 14.95 19.5 14.4 19.5 13.4V5.5"
            stroke="url(#nuvioRoyalGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.2, opacity: 0.7 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx="19.5"
            cy="18"
            r="2.3"
            fill="#FFFFFF"
            animate={{
              scale: [1, 1.32, 1],
              opacity: [0.9, 1, 0.9],
            }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Nuvio
            </span>
            <span className="rounded-md bg-gradient-to-r from-[#6B21A8] to-[#881337] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white border border-white/20 shadow-sm">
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
