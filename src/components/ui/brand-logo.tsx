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
      {/* Static Executive Monogram Crest ("M" + "P" Architectural Seal) */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient p-[1.5px] shadow-sm">
        <div className="flex h-full w-full items-center justify-center rounded-[10.5px] bg-[#0B172A] dark:bg-[#130B1E]">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="mhpCrestGrad"
                x1="3"
                y1="4"
                x2="21"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#7DD3FC" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            {/* Geometric executive M-crest pillars & chevron */}
            <path
              d="M4.2 18.5V6.2L9.4 13.1L14.6 6.2V18.5"
              stroke="url(#mhpCrestGrad)"
              strokeWidth="2.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Refined executive P accent loop */}
            <path
              d="M14.6 6.2H18.1C19.6 6.2 20.6 7.2 20.6 8.7C20.6 10.2 19.6 11.2 18.1 11.2H14.6"
              stroke="#FFFFFF"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Precision crown diamond accent */}
            <rect x="8.15" y="15.8" width="2.5" height="2.5" rx="0.7" fill="#38BDF8" />
          </svg>
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-[13px] sm:text-[15px] font-bold tracking-tight text-ink whitespace-nowrap">
              Mahmudul Hasan Pulok
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="rounded bg-brand-gradient px-1.5 py-[1px] font-mono text-[8.5px] font-bold uppercase tracking-wider text-white">
              OS
            </span>
            <span className="text-[9.5px] font-semibold tracking-[0.12em] uppercase text-muted whitespace-nowrap">
              Commerce AI
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
