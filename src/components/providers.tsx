"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";

export type ThemeMode = "dark" | "light";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function applyThemeToDom(mode: ThemeMode) {
  document.documentElement.setAttribute("data-palette", mode);
  document.documentElement.classList.toggle("dark", mode === "dark");
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("nuvio_theme_mode") as ThemeMode | null;
    if (saved === "light" || saved === "dark") {
      setThemeState(saved);
      applyThemeToDom(saved);
    } else {
      applyThemeToDom("dark");
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    window.localStorage.setItem("nuvio_theme_mode", mode);
    applyThemeToDom(mode);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
        {children}
        <Toaster
          position="top-right"
          theme={theme}
          toastOptions={{
            style: {
              background:
                theme === "dark" ? "rgba(20, 14, 28, 0.96)" : "rgba(255, 255, 255, 0.97)",
              border:
                theme === "dark"
                  ? "1px solid rgba(183, 132, 247, 0.32)"
                  : "1px solid rgba(107, 33, 168, 0.22)",
              backdropFilter: "blur(16px)",
              color: theme === "dark" ? "#FCFAFF" : "#120C18",
            },
          }}
        />
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
