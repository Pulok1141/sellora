"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette, Check } from "lucide-react";
import { PALETTES, useTheme } from "@/components/providers";
import { cn } from "@/lib/format";

export function PaletteSwitcher({ compact = false }: { compact?: boolean }) {
  const { palette, setPalette } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onClickOutside);
    return () => window.removeEventListener("mousedown", onClickOutside);
  }, []);

  const active = PALETTES.find((p) => p.id === palette) || PALETTES[0];

  return (
    <div ref={ref} className="relative">
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Choose Color Theme"
        title="Switch Luxury Color Theme"
        className="flex items-center gap-2 rounded-xl glass-panel px-2.5 py-2 text-xs font-semibold text-ink hover:border-jade/50 transition-colors"
      >
        <Palette className="h-3.5 w-3.5 text-jade shrink-0" />
        <div className="flex items-center -space-x-1">
          {active.swatches.map((hex, i) => (
            <span
              key={i}
              className="h-3 w-3 rounded-full border border-canvas"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
        {!compact && <span className="hidden xl:inline text-[11px]">{active.name}</span>}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="glass-strong absolute right-0 mt-2 w-68 min-w-[260px] rounded-2xl border border-jade/35 p-2.5 shadow-2xl z-50"
          >
            <div className="px-2 pb-2 pt-1 text-[10px] font-mono font-bold uppercase tracking-wider text-muted">
              Royal Color Palettes
            </div>
            <div className="space-y-1">
              {PALETTES.map((p) => {
                const isSelected = p.id === palette;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPalette(p.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-all",
                      isSelected
                        ? "bg-jade/18 text-ink font-bold border border-jade/40"
                        : "text-muted hover:bg-surface-elevated/80 hover:text-ink border border-transparent"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center -space-x-1 shrink-0">
                        {p.swatches.map((hex, idx) => (
                          <span
                            key={idx}
                            className="h-3.5 w-3.5 rounded-full border border-canvas shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div>
                        <div className="leading-tight">{p.name}</div>
                        <div className="text-[10px] text-muted font-normal">{p.subtitle}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="h-3.5 w-3.5 text-jade shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
