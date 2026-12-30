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
        whileHover={{ rotate: 8, scale: 1.09 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0712] border border-white/25 shadow-[0_0_28px_-6px_rgba(183,132,247,0.6)] overflow-hidden"
      >
        {/* Continuous Running Conic Orbital Halo */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute -inset-[2px] rounded-xl opacity-85"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, #B784F7 75deg, #FFFFFF 135deg, #9B1C3A 215deg, transparent 320deg)",
          }}
        />
        <div className="absolute inset-[1.75px] rounded-[10px] bg-gradient-to-br from-[#160D24] via-[#0B0712] to-[#240914]" />

        <svg
          width="24"
          height="24"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative z-10"
        >
          <defs>
            <linearGradient
              id="nuvioCrownGrad"
              x1="3"
              y1="3"
              x2="25"
              y2="25"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#B91C4A" />
            </linearGradient>
          </defs>

          {/* Subtle Royal Prism Frame Diamond */}
          <path
            d="M14 2.5L24.5 8.5V19.5L14 25.5L3.5 19.5V8.5L14 2.5Z"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.1"
          />

          {/* Base Sculpted N Wave */}
          <motion.path
            d="M8.5 19.5V9.2C8.5 8.2 9.65 7.68 10.4 8.32L17.6 14.68C18.35 15.32 19.5 14.8 19.5 13.8V8.5"
            stroke="url(#nuvioCrownGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.25, opacity: 0.7 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Running White Photon Spark Racing Continuously Along the N Stroke */}
          <motion.path
            d="M8.5 19.5V9.2C8.5 8.2 9.65 7.68 10.4 8.32L17.6 14.68C18.35 15.32 19.5 14.8 19.5 13.8V8.5"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 36"
            animate={{ strokeDashoffset: [42, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
            opacity={0.9}
          />

          {/* Breathing Crown Jewel Accent */}
          <motion.circle
            cx="19.5"
            cy="19.2"
            r="2.1"
            fill="#FFFFFF"
            animate={{
              scale: [1, 1.38, 1],
              opacity: [0.8, 1, 0.8],
            }}
            transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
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
