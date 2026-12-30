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
  const rimId = `sellora-rim-${uid}`;
  const bgId = `sellora-bg-${uid}`;
  const auraId = `sellora-aura-${uid}`;
  const upperId = `sellora-upper-${uid}`;
  const lowerId = `sellora-lower-${uid}`;
  const sparkId = `sellora-spark-${uid}`;

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Static Sculpted Sellora Emblem — Interlocking Commerce Ribbon "S" + Aura Gem */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-[0_6px_18px_-6px_rgba(2,132,199,0.45)] dark:shadow-[0_6px_22px_-6px_rgba(56,189,248,0.38)]">
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-10 w-10"
        >
          <defs>
            {/* Outer luminous sapphire-cyan rim */}
            <linearGradient id={rimId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="48%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#2DD4BF" />
            </linearGradient>

            {/* Deep midnight-ocean gem interior */}
            <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0C2248" />
              <stop offset="55%" stopColor="#091632" />
              <stop offset="100%" stopColor="#142C63" />
            </linearGradient>

            {/* Soft radial top-left crystalline aura glow */}
            <radialGradient
              id={auraId}
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(11 9) rotate(48) scale(26)"
            >
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
              <stop offset="60%" stopColor="#2563EB" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#091632" stopOpacity="0" />
            </radialGradient>

            {/* Upper interlocking ribbon (Pearl White -> Luminous Sky -> Azure) */}
            <linearGradient id={upperId} x1="10" y1="8" x2="29" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="52%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>

            {/* Lower interlocking ribbon (Aqua Teal -> Sky Blue -> Royal Indigo) */}
            <linearGradient id={lowerId} x1="11" y1="18" x2="30" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>

            {/* Subtle champagne-gold AI crest star */}
            <linearGradient id={sparkId} x1="27" y1="7" x2="33" y2="13" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>

          {/* Outer Squircle Frame */}
          <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11.25" fill={`url(#${bgId})`} stroke={`url(#${rimId})`} strokeWidth="1.5" />

          {/* Subtle Inner Aura Wash */}
          <rect x="1.5" y="1.5" width="37" height="37" rx="10.5" fill={`url(#${auraId})`} />

          {/* Delicate geometric commerce-bag arch outline behind the ribbon */}
          <path
            d="M15.2 10.2C15.2 7.8 17.3 6.2 20 6.2C22.7 6.2 24.8 7.8 24.8 10.2"
            stroke="#7DD3FC"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Lower Sculpted Ribbon Fold (Completing the Dimensional S) */}
          <path
            d="M15.8 19.6L23.5 22.1C26.9 23.2 28.4 25.1 28.4 27.6C28.4 30.8 25.3 33.1 20.4 33.1C16.2 33.1 13.1 31.6 11.4 29.4C10.9 28.8 11.2 27.9 11.9 27.6L14.5 26.6C15.1 26.4 15.7 26.6 16.1 27.1C17.1 28.2 18.6 28.9 20.5 28.9C22.4 28.9 23.5 28.2 23.5 27.2C23.5 26.2 22.6 25.6 20.6 25L14.1 22.9C13.5 22.7 13.2 22.1 13.5 21.5L14.8 19.9C15.1 19.5 15.4 19.5 15.8 19.6Z"
            fill={`url(#${lowerId})`}
          />

          {/* Center Overlap Depth Crease for 3D Origami Feel */}
          <path
            d="M14.3 19.2L25.2 22.7"
            stroke="#061024"
            strokeOpacity="0.45"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Upper Sculpted Ribbon Fold */}
          <path
            d="M27.8 12.9C26.3 10.6 23.4 9.2 19.6 9.2C14.7 9.2 11.6 11.5 11.6 14.8C11.6 17.5 13.4 19.3 17.1 20.5L23.2 22.4C23.8 22.6 24.4 22.4 24.7 21.9L25.9 20.2C26.2 19.7 26 19 25.4 18.8L18.7 16.6C16.9 16 16.3 15.3 16.3 14.5C16.3 13.6 17.4 12.9 19.3 12.9C21.2 12.9 22.6 13.5 23.6 14.6C24 15.1 24.6 15.2 25.2 15L27.4 14.2C28 13.9 28.2 13.4 27.8 12.9Z"
            fill={`url(#${upperId})`}
          />

          {/* Signature 4-Point AI Aura Sparkle Accent (Static) */}
          <path
            d="M30.2 7.2L31 9.5L33.3 10.3L31 11.1L30.2 13.4L29.4 11.1L27.1 10.3L29.4 9.5L30.2 7.2Z"
            fill={`url(#${sparkId})`}
          />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-[19px] font-extrabold tracking-tight text-ink">
              Sell
              <span className="bg-gradient-to-r from-[#0284C7] via-[#2563EB] to-[#0D9488] dark:from-[#7DD3FC] dark:via-[#60A5FA] dark:to-[#2DD4BF] bg-clip-text text-transparent">
                ora
              </span>
            </span>
            <span className="rounded-md bg-brand-gradient px-1.5 py-[2px] font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-xs">
              AI
            </span>
          </div>
          <span className="mt-0.5 text-[9px] font-bold tracking-[0.18em] uppercase text-muted">
            Commerce OS
          </span>
        </div>
      )}
    </div>
  );
}
