"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";

export type PaletteId = "imperial" | "crimson" | "porcelain" | "aurora" | "cobalt";

export const PALETTES: Array<{
  id: PaletteId;
  name: string;
  subtitle: string;
  mode: "dark" | "light";
  swatches: [string, string, string, string];
}> = [
  {
    id: "imperial",
    name: "Imperial Velvet",
    subtitle: "Royal Purple · Black · Maroon · White",
    mode: "dark",
    swatches: ["#8B2FC9", "#09070C", "#881337", "#FFFFFF"],
  },
  {
    id: "crimson",
    name: "Crimson Noir",
    subtitle: "Maroon · Pitch Black · Violet · White",
    mode: "dark",
    swatches: ["#BE123C", "#080306", "#C084FC", "#FFFFFF"],
  },
  {
    id: "porcelain",
    name: "Royal Porcelain",
    subtitle: "Pure White · Purple · Maroon",
    mode: "light",
    swatches: ["#FFFFFF", "#7E22CE", "#9F1239", "#120A1A"],
  },
  {
    id: "aurora",
    name: "Aurora Obsidian",
    subtitle: "Jade · Obsidian · Coral",
    mode: "dark",
    swatches: ["#14F1C9", "#050A0E", "#FF6B4A", "#FFB84D"],
  },
  {
    id: "cobalt",
    name: "Midnight Sapphire",
    subtitle: "Azure · Violet · Deep Navy",
    mode: "dark",
    swatches: ["#38BDF8", "#040A18", "#A855F7", "#FFFFFF"],
  },
];

interface ThemeContextValue {
  palette: PaletteId;
  theme: "dark" | "light";
  setPalette: (id: PaletteId) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  palette: "imperial",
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
  const [palette, setPaletteState] = useState<PaletteId>("imperial");

  useEffect(() => {
    const saved = window.localStorage.getItem("nuvio_palette_v2") as PaletteId | null;
    if (saved && PALETTES.some((p) => p.id === saved)) {
      setPaletteState(saved);
      applyPaletteToDom(saved);
    } else {
      applyPaletteToDom("imperial");
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const setPalette = (id: PaletteId) => {
    setPaletteState(id);
    window.localStorage.setItem("nuvio_palette_v2", id);
    applyPaletteToDom(id);
  };

  const theme: "dark" | "light" =
    PALETTES.find((p) => p.id === palette)?.mode ?? "dark";

  const toggleTheme = () => {
    const next: PaletteId = theme === "dark" ? "porcelain" : "imperial";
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
                theme === "dark" ? "rgba(22, 11, 34, 0.95)" : "rgba(255, 255, 255, 0.96)",
              border: "1px solid rgba(192, 132, 252, 0.35)",
              backdropFilter: "blur(16px)",
              color: theme === "dark" ? "#FFFDFF" : "#120A1A",
            },
          }}
        />
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
