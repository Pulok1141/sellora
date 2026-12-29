"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";

export type PaletteId = "aurora" | "amethyst" | "sunset" | "cobalt" | "alabaster";

export const PALETTES: Array<{
  id: PaletteId;
  name: string;
  mode: "dark" | "light";
  swatches: [string, string, string];
}> = [
  {
    id: "aurora",
    name: "Aurora Obsidian",
    mode: "dark",
    swatches: ["#14F1C9", "#38BDF8", "#FF6B4A"],
  },
  {
    id: "amethyst",
    name: "Royal Amethyst",
    mode: "dark",
    swatches: ["#C084FC", "#EC4899", "#FACC15"],
  },
  {
    id: "sunset",
    name: "Emerald Sunset",
    mode: "dark",
    swatches: ["#34D399", "#FB923C", "#FB7185"],
  },
  {
    id: "cobalt",
    name: "Cobalt Neon",
    mode: "dark",
    swatches: ["#38BDF8", "#818CF8", "#A3E635"],
  },
  {
    id: "alabaster",
    name: "Alabaster Silk",
    mode: "light",
    swatches: ["#05967D", "#E84D2B", "#D97706"],
  },
];

interface ThemeContextValue {
  palette: PaletteId;
  theme: "dark" | "light";
  setPalette: (id: PaletteId) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  palette: "aurora",
  theme: "dark",
  setPalette: () => {},
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function applyPaletteToDom(id: PaletteId) {
  const meta = PALETTES.find((p) => p.id === id) || PALETTES[0];
  document.documentElement.setAttribute("data-palette", meta.id);
  document.documentElement.classList.toggle("dark", meta.mode === "dark");
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [palette, setPaletteState] = useState<PaletteId>("aurora");

  useEffect(() => {
    const saved = window.localStorage.getItem("nuvio_palette") as PaletteId | null;
    if (saved && PALETTES.some((p) => p.id === saved)) {
      setPaletteState(saved);
      applyPaletteToDom(saved);
    } else {
      applyPaletteToDom("aurora");
    }

    // Register Service Worker for real PWA installability
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const setPalette = (id: PaletteId) => {
    setPaletteState(id);
    window.localStorage.setItem("nuvio_palette", id);
    applyPaletteToDom(id);
  };

  const theme: "dark" | "light" =
    PALETTES.find((p) => p.id === palette)?.mode ?? "dark";

  const toggleTheme = () => {
    const next: PaletteId = theme === "dark" ? "alabaster" : "aurora";
    setPalette(next);
  };

  return (
    <ThemeContext.Provider value={{ palette, theme, setPalette, toggleTheme }}>
      <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
        {children}
        <Toaster
          position="top-right"
          theme={theme}
          toastOptions={{
            style: {
              background:
                theme === "dark" ? "rgba(11, 20, 29, 0.94)" : "rgba(255, 255, 255, 0.96)",
              border: "1px solid rgba(20, 241, 201, 0.3)",
              backdropFilter: "blur(16px)",
              color: theme === "dark" ? "#F0F7F8" : "#0A141C",
            },
          }}
        />
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
