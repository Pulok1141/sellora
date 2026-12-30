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
  const topGradId = `sellora-top-${uid}`;
  const botGradId = `sellora-bot-${uid}`;

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Static Executive Luxury Monogram — Sculpted Sellora "S" Ribbon Crest */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient p-[1.5px] shadow-sm">
        <div className="flex h-full w-full items-center justify-center rounded-[10.5px] bg-[#0B172A] dark:bg-[#130B1E]">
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
                id={topGradId}
                x1="4"
                y1="4"
                x2="20"
                y2="14"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#7DD3FC" />
              </linearGradient>
              <linearGradient
                id={botGradId}
                x1="4"
                y1="11"
                x2="20"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>
            {/* Upper sculpted S ribbon */}
            <path
              d="M17.8 7.1C16.6 5.5 14.5 4.7 12.1 4.7C8.9 4.7 6.6 6.3 6.6 8.6C6.6 10.9 8.6 11.9 11.8 12.4L13.1 12.6"
              stroke={`url(#${topGradId})`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Lower sculpted S ribbon */}
            <path
              d="M10.9 11.6L12.3 11.8C15.5 12.3 17.5 13.4 17.5 15.7C17.5 18 15.1 19.5 11.9 19.5C9.5 19.5 7.4 18.6 6.2 17"
              stroke={`url(#${botGradId})`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Subtle luxury aura facet dot */}
            <circle cx="17.8" cy="7.1" r="1.4" fill="#38BDF8" />
          </svg>
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Sellora
            </span>
            <span className="rounded-md bg-brand-gradient px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-white">
              AI
            </span>
          </div>
          <span className="text-[9.5px] font-semibold tracking-[0.15em] uppercase text-muted mt-0.5">
            Commerce OS
          </span>
        </div>
      )}
    </div>
  );
}
