import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-canvas)",
        foreground: "var(--text-primary)",
        canvas: "var(--bg-canvas)",
        accent: {
          primary: "var(--accent-primary)",
          deep: "var(--accent-deep)",
          glow: "var(--accent-glow)",
        },
        glass: {
          surface: "var(--glass-bg)",
          elevated: "var(--glass-bg-elevated)",
          subtle: "var(--glass-bg-subtle)",
          border: "var(--glass-border)",
          "border-strong": "var(--glass-border-strong)",
        },
      },
      backdropBlur: {
        "glass-sm": "12px",
        glass: "18px",
        "glass-lg": "24px",
      },
      backdropSaturate: {
        glass: "1.8",
      },
      boxShadow: {
        glass: "var(--glass-shadow)",
        "glass-hover": "var(--glass-shadow-hover)",
        "glass-nav": "var(--glass-nav-shadow)",
        "glass-pill": "var(--glass-pill-shadow)",
        "glass-glow": "0 0 24px var(--accent-glow)",
      },
      borderRadius: {
        glass: "1.25rem",
        "glass-lg": "1.75rem",
      },
      keyframes: {
        "ambient-float": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(18px, -22px, 0) scale(1.06)" },
        },
        "ambient-float-reverse": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(-20px, 16px, 0) scale(0.95)" },
        },
      },
      animation: {
        "ambient-float": "ambient-float 18s ease-in-out infinite",
        "ambient-float-slow": "ambient-float-reverse 24s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
