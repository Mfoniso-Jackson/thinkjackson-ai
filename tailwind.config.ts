import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      screens: {
        // Additive only — sm/md/lg/xl/2xl keep their defaults. "wide" is the
        // large-desktop tier from the responsive review, for surfaces (the
        // future graph view) that specifically need more than 1280px, not a
        // replacement for the existing xl/2xl usage across the site.
        wide: "1440px"
      },
      // Colours are CSS variables (RGB channels) so the same classes work in
      // both themes; values live in app/globals.css. "white" is the
      // foreground colour: text-white is the heading colour in either theme.
      colors: {
        white: "rgb(var(--fg) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        graphite: "rgb(var(--graphite) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        line: "var(--line)",
        signal: "rgb(var(--signal) / <alpha-value>)",
        volt: "rgb(var(--volt) / <alpha-value>)",
        steel: "rgb(var(--steel) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)"
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "SFMono-Regular", "Menlo", "monospace"]
      },
      boxShadow: {
        glow: "0 0 80px rgb(var(--signal) / 0.13)"
      }
    }
  },
  plugins: []
};

export default config;
