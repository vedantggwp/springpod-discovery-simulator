import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["Avenir Next", "Avenir", "Helvetica Neue", "sans-serif"],
        body: ["Avenir Next", "Avenir", "Helvetica Neue", "sans-serif"],
      },
      /* Typography: proportional scale by function (~1.2 ratio)
       * Display 2xl | H1 xl | H2 lg | Body base | Caption sm | Overline xs */
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.5rem" }],
        xl: ["1.25rem", { lineHeight: "1.5rem" }],
        "2xl": ["1.5rem", { lineHeight: "1.5rem" }],
      },
      colors: {
        "case-ground": "#101820",
        "case-panel": "#16222c",
        "case-raised": "#1b2a35",
        "case-ink": "#f2efe8",
        "case-muted": "#a8b4bc",
        "case-faint": "#6f7f89",
        "case-amber": "#ffb454",
        "case-teal": "#7cc7b7",
        "case-coral": "#ff876f",
      },
      animation: {
        blink: "blink 1s step-end infinite",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
  ],
} satisfies Config;
