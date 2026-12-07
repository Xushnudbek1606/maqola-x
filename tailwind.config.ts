import type { Config } from "tailwindcss";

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
        navy: {
          50: "#f0f4fa",
          100: "#dce6f4",
          200: "#bfd2ec",
          300: "#93b4df",
          400: "#608ece",
          500: "#3c6eb9",
          600: "#2a559c",
          700: "#22447e",
          800: "#1e3a69",
          900: "#14274a",
          950: "#0b172e",
        },
        gold: {
          400: "#eab308",
          500: "#ca8a04",
          600: "#a16207",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "\"Times New Roman\"", "Times", "serif"],
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "\"Segoe UI\"",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
