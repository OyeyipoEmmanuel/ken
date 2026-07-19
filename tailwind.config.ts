import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#12110f",
        paper: "#f6f0e7",
        ember: "#ff5a1f",
        moss: "#2f5d50",
        line: "#ded4c6",
        void: "#10100e",
        bone: "#f4ead8",
        acid: "#d7ff3f",
        ash: "#8f8a80",
        scar: "#ff4d2d",
        brass: "#b88746",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-space-grotesk)", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        hard: "6px 6px 0 0 #12110f",
        acid: "8px 8px 0 0 #d7ff3f",
        low: "0 18px 60px rgba(0, 0, 0, 0.32)",
      },
    },
  },
  plugins: [],
};

export default config;
