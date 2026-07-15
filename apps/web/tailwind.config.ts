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
        // Original AMP brand scale — cool sky-blue anchor of the blue→purple
        // gradient direction. Not copied from any reference; tuned for AMP.
        brand: {
          50: "#eef3ff",
          100: "#dbe4ff",
          200: "#bccdff",
          300: "#8fabff",
          400: "#5d80fb",
          500: "#3b5ff2",
          600: "#2742dd",
          700: "#1f33b4",
          800: "#1e2f90",
          900: "#1d2c73",
          950: "#141a45",
        },
        // Original AMP accent scale — lavender/violet companion that closes the
        // gradient. Pairs with `brand` for the soft blue→purple aesthetic.
        accent: {
          50: "#f4eeff",
          100: "#e9dcff",
          200: "#d4bcff",
          300: "#b48fff",
          400: "#915cf4",
          500: "#7b3ee8",
          600: "#6629cf",
          700: "#551fac",
          800: "#461b8a",
          900: "#3b1a71",
          950: "#241049",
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
        soft: "0 1px 2px rgba(16, 24, 64, 0.04), 0 8px 24px rgba(16, 24, 64, 0.06)",
        glow: "0 10px 40px -12px rgba(59, 95, 242, 0.45)",
        card: "0 1px 3px rgba(16, 24, 64, 0.05), 0 12px 32px -16px rgba(59, 95, 242, 0.25)",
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
