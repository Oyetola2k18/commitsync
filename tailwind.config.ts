import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          purple: "#a855f7",
          blue: "#3b82f6",
          green: "#22d3ee",
          pink: "#ec4899",
        },
        dark: {
          950: "#030712",
          900: "#0a0a14",
          800: "#0f0f1e",
          700: "#141428",
          600: "#1a1a35",
          500: "#252545",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "neon-grid": "radial-gradient(circle at 50% 0%, rgba(168,85,247,0.15) 0%, transparent 60%), linear-gradient(rgba(168,85,247,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.03) 1px, transparent 1px)",
        "glow-purple": "radial-gradient(ellipse at center, rgba(168,85,247,0.3) 0%, transparent 70%)",
        "glow-blue": "radial-gradient(ellipse at center, rgba(59,130,246,0.3) 0%, transparent 70%)",
        "glass": "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
      },
      boxShadow: {
        "neon-purple": "0 0 20px rgba(168,85,247,0.5), 0 0 40px rgba(168,85,247,0.2)",
        "neon-blue": "0 0 20px rgba(59,130,246,0.5), 0 0 40px rgba(59,130,246,0.2)",
        "neon-green": "0 0 20px rgba(34,211,238,0.5), 0 0 40px rgba(34,211,238,0.2)",
        "glass": "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)",
        "glass-lg": "0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "scanline": "scanline 8s linear infinite",
        "counter": "counter 0.5s ease-out forwards",
        "badge-pulse": "badgePulse 2s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
        "slide-up": "slideUp 0.4s ease-out forwards",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(168,85,247,0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(168,85,247,0.8), 0 0 80px rgba(168,85,247,0.4)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        badgePulse: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(239,68,68,0.5)" },
          "50%": { boxShadow: "0 0 30px rgba(239,68,68,0.9), 0 0 60px rgba(239,68,68,0.4)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
