import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-elevated": "rgb(var(--surface-elevated) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        jade: {
          DEFAULT: "rgb(var(--brand-primary) / <alpha-value>)",
          400: "rgb(var(--brand-primary-light) / <alpha-value>)",
          500: "rgb(var(--brand-primary) / <alpha-value>)",
          600: "rgb(var(--brand-primary-dark) / <alpha-value>)",
          700: "rgb(var(--brand-primary-dark) / <alpha-value>)",
        },
        coral: {
          DEFAULT: "rgb(var(--brand-maroon) / <alpha-value>)",
          400: "rgb(var(--brand-maroon-light) / <alpha-value>)",
          500: "rgb(var(--brand-maroon) / <alpha-value>)",
          600: "rgb(var(--brand-maroon-dark) / <alpha-value>)",
        },
        amberlux: {
          DEFAULT: "rgb(var(--brand-highlight) / <alpha-value>)",
          400: "rgb(var(--brand-highlight) / <alpha-value>)",
          500: "rgb(var(--brand-highlight) / <alpha-value>)",
          600: "rgb(var(--brand-maroon-light) / <alpha-value>)",
        },
        orchid: {
          DEFAULT: "rgb(var(--brand-primary-light) / <alpha-value>)",
          500: "rgb(var(--brand-primary) / <alpha-value>)",
        },
      },
      boxShadow: {
        "jade-glow": "0 0 38px -8px rgba(var(--brand-primary), 0.45)",
        "coral-glow": "0 0 38px -8px rgba(var(--brand-maroon), 0.5)",
        "glass-panel":
          "0 22px 60px -24px rgba(0, 0, 0, 0.72), inset 0 1px 0 0 rgba(255, 255, 255, 0.09)",
      },
      keyframes: {
        "aurora-drift": {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(32px, -24px) scale(1.08)" },
          "66%": { transform: "translate(-24px, 20px) scale(0.95)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        "scan-beam": {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "20%": { opacity: "1" },
          "80%": { opacity: "1" },
          "100%": { transform: "translateY(500%)", opacity: "0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "100%": { transform: "scale(1.65)", opacity: "0" },
        },
      },
      animation: {
        "aurora-drift": "aurora-drift 16s ease-in-out infinite",
        shimmer: "shimmer 2.4s ease-in-out infinite",
        "scan-beam": "scan-beam 1.8s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.22, 1, 0.36, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
