import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0D10",
        charcoal: "#12161C",
        sapphire: "#0077B6",
        cyan: "#00B4D8",
        champagne: "#C5A880",
        alabaster: "#F8FAFC",
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta-sans)", "sans-serif"],
        display: ["var(--font-cinzel)", "serif"],
      },
    },
  },
  plugins: [],
}
export default config