"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";

export type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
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
  const [theme, setThemeState] = useState<ThemeMode>("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("mhp_theme_mode_v4") as ThemeMode | null;
    if (saved === "light" || saved === "dark") {
      setThemeState(saved);
      applyThemeToDom(saved);
    } else {
      applyThemeToDom("light");
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    window.localStorage.setItem("mhp_theme_mode_v4", mode);
    applyThemeToDom(mode);
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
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
                theme === "dark" ? "rgba(20, 14, 28, 0.96)" : "rgba(248, 252, 255, 0.98)",
              border:
                theme === "dark"
                  ? "1px solid rgba(183, 132, 247, 0.32)"
                  : "1px solid rgba(14, 165, 233, 0.28)",
              backdropFilter: "blur(16px)",
              color: theme === "dark" ? "#FCFAFF" : "#0C1B33",
            },
          }}
        />
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
