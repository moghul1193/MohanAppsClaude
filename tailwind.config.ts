import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a0b",
          card: "#161618",
          subtle: "#1f1f22",
          light: "#ffffff",
          "light-card": "#f5f5f7",
          "light-subtle": "#eaeaee"
        },
        ink: {
          DEFAULT: "#f4f4f5",
          dim: "#a1a1aa",
          faint: "#71717a",
          dark: "#0a0a0b",
          "dark-dim": "#52525b"
        },
        accent: {
          DEFAULT: "#22c55e",
          warn: "#f59e0b",
          danger: "#ef4444",
          info: "#38bdf8"
        }
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Text",
          "Segoe UI",
          "Roboto",
          "system-ui",
          "sans-serif"
        ]
      }
    }
  },
  plugins: []
};

export default config;
