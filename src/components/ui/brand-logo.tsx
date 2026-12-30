"use client";

import React, { useId } from "react";
import { cn } from "@/lib/format";

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const topId = `sellora-f-top-${uid}`;
  const midId = `sellora-f-mid-${uid}`;
  const botId = `sellora-f-bot-${uid}`;
  const shadowId = `sellora-f-sh-${uid}`;

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Static Freestanding Origami Crystal "S" Mark — 180-deg Symmetric Multi-Faceted Azure Jewel */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-10 w-10 drop-shadow-[0_6px_14px_rgba(2,132,199,0.28)] dark:drop-shadow-[0_6px_16px_rgba(56,189,248,0.34)]"
        >
          <defs>
            {/* Top ribbon facet: Luminous Sky Cyan -> Ocean Azure */}
            <linearGradient id={topId} x1="12" y1="8" x2="54" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>

            {/* Center folded prism bridge: Vivid Azure -> Royal Cobalt -> Deep Indigo */}
            <linearGradient id={midId} x1="16" y1="20" x2="48" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>

            {/* Bottom ribbon facet: Royal Blue -> Bright Sky -> Vibrant Aqua */}
            <linearGradient id={botId} x1="10" y1="38" x2="52" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="52%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>

            {/* Subtle fold depth gradient on center bridge */}
            <linearGradient id={shadowId} x1="16" y1="25" x2="48" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0C1B33" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#0C1B33" stopOpacity="0" />
              <stop offset="100%" stopColor="#0C1B33" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* Center Folded Crystal Bridge */}
          <path d="M16 25.5L32 18L48 38.5L32 46L16 25.5Z" fill={`url(#${midId})`} />
          <path d="M16 25.5L32 18L48 38.5L32 46L16 25.5Z" fill={`url(#${shadowId})`} />

          {/* Upper Origami Ribbon Wing */}
          <path
            d="M25.5 10H48.5C51.8 10 53.5 14 51.2 16.3L42.8 24.7C41.8 25.7 40.4 26.3 39 26.3H16C12.7 26.3 11 22.3 13.3 20L21.7 11.6C22.7 10.6 24.1 10 25.5 10Z"
            fill={`url(#${topId})`}
          />

          {/* Lower Origami Ribbon Wing (Exact 180-deg Symmetry) */}
          <path
            d="M38.5 54H15.5C12.2 54 10.5 50 12.8 47.7L21.2 39.3C22.2 38.3 23.6 37.7 25 37.7H48C51.3 37.7 53 41.7 50.7 44L42.3 52.4C41.3 53.4 39.9 54 38.5 54Z"
            fill={`url(#${botId})`}
          />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-[21px] font-bold tracking-[-0.035em] text-ink">
            Sellora
          </span>
          <span className="mt-0.5 text-[9px] font-bold tracking-[0.2em] uppercase text-muted">
            Commerce OS
          </span>
        </div>
      )}
    </div>
  );
}
