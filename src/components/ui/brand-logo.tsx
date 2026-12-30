"use client";

import React from "react";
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
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] via-[#581C87] to-[#881337] p-[1.5px] shadow-sm">
        <div className="flex h-full w-full items-center justify-center rounded-[10.5px] bg-[#130B1E]">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="nuvioProDiag"
                x1="5"
                y1="5"
                x2="19"
                y2="19"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#D8B4FE" />
                <stop offset="100%" stopColor="#BE244A" />
              </linearGradient>
            </defs>
            {/* Left vertical pillar */}
            <rect x="4.75" y="4.75" width="3.2" height="14.5" rx="1.2" fill="#FFFFFF" />
            {/* Right vertical pillar */}
            <rect x="16.05" y="4.75" width="3.2" height="14.5" rx="1.2" fill="#FFFFFF" fillOpacity="0.92" />
            {/* Precision architectural ribbon diagonal */}
            <path
              d="M6.2 6.05L17.8 17.95"
              stroke="url(#nuvioProDiag)"
              strokeWidth="3.25"
              strokeLinecap="round"
            />
            {/* Refined geometric top-right crest accent */}
            <rect x="16.05" y="4.75" width="3.2" height="3.2" rx="1.1" fill="#BE244A" />
          </svg>
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Nuvio
            </span>
            <span className="rounded-md bg-gradient-to-r from-[#6D28D9] to-[#881337] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
              OS
            </span>
          </div>
          <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-muted mt-0.5">
            Commerce AI
          </span>
        </div>
      )}
    </div>
  );
}
