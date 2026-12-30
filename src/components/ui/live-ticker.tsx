"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/format";

export interface TickerItem {
  label: string;
  value: string;
  tone?: "purple" | "maroon" | "white";
}

export function LiveCommerceTicker({
  items,
  className,
}: {
  items: TickerItem[];
  className?: string;
}) {
  if (!items.length) return null;
  const loop = [...items, ...items];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/10 bg-surface/75 py-2.5 backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-canvas to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-canvas to-transparent" />

      <div className="animate-marquee flex w-max items-center gap-3 px-4">
        {loop.map((item, idx) => (
          <div
            key={idx}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-canvas/75 px-3.5 py-1 text-[11px] whitespace-nowrap"
          >
            <motion.span
              animate={{ opacity: [0.45, 1, 0.45], scale: [0.9, 1.2, 0.9] }}
              transition={{ duration: 2, repeat: Infinity, delay: (idx % 5) * 0.25 }}
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                item.tone === "maroon"
                  ? "bg-[#BE244A]"
                  : item.tone === "white"
                  ? "bg-white"
                  : "bg-[#B784F7]"
              )}
            />
            <span className="text-muted font-medium">{item.label}</span>
            <span className="font-mono font-bold text-ink">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
