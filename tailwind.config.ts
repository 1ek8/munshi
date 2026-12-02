import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f1a14",
        paper: "#fffdf8",
        cream: "#f7f1e6",
        saffron: "#d9662b",
        "saffron-dark": "#b54f1d",
        leaf: "#2f6b4f",
        clay: "#8a7a66",
        line: "#e8dccb",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Noto Sans Devanagari",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        display: ["Georgia", "Noto Serif Devanagari", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(31,26,20,0.04), 0 8px 24px rgba(31,26,20,0.06)",
        lift: "0 12px 32px rgba(31,26,20,0.12)",
      },
      keyframes: {
        pulseMic: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(217,102,43,0.35)" },
          "50%": { boxShadow: "0 0 0 14px rgba(217,102,43,0)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        pulseMic: "pulseMic 1.8s ease-in-out infinite",
        rise: "rise 0.25s ease-out both",
        shimmer: "shimmer 1.4s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
