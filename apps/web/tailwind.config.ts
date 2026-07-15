import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // AMP brand scale — deep navy / charcoal. Anchors the dark hero,
        // divider bar, and footer for a confident, trustworthy base.
        brand: {
          50: "#f4f5f7",
          100: "#e4e7ec",
          200: "#c7cdd6",
          300: "#9aa3b2",
          400: "#5b6675",
          500: "#2b3645",
          600: "#1c2430",
          700: "#141b26",
          800: "#0f1520",
          900: "#0b111c",
          950: "#070b12",
        },
        // AMP accent scale — warm orange. Used for CTAs, highlights, and
        // emphasis so the page reads bold rather than soft/pastel.
        accent: {
          50: "#fff3e9",
          100: "#ffe3cc",
          200: "#ffc599",
          300: "#ff9d5c",
          400: "#ff7a26",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
          950: "#431407",
        },
        // Theme-aware tokens. Values are space-separated RGB channels so Tailwind
        // can apply opacity (rgb(var(--x) / <alpha-value>)). They flip under
        // `.dark` (see globals.css) for a complementary dark blue/purple palette.
        canvas: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        muted: "rgb(var(--surface-muted) / <alpha-value>)",
        line: "rgb(var(--border) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--fg) / <alpha-value>)",
          muted: "rgb(var(--fg-muted) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.06)",
        glow: "0 10px 40px -12px rgba(249, 115, 22, 0.5)",
        card: "0 1px 3px rgba(15, 23, 42, 0.06), 0 12px 32px -16px rgba(15, 23, 42, 0.18)",
      },
      backgroundImage: {
        "amp-gradient":
          "linear-gradient(135deg, var(--brand-400) 0%, var(--accent-500) 100%)",
      },
      keyframes: {
        "aurora-float": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(0, -24px, 0) scale(1.06)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "aurora-float": "aurora-float 14s ease-in-out infinite",
        "fade-up": "fade-up 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
