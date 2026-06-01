import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#14171f",
        paper: "#f7f6f1",
        line: "#d8d6cc",
        teal: "#0f8b8d",
        cobalt: "#2f5bea",
        saffron: "#d78a12",
        rose: "#c64161",
        leaf: "#327c54",
      },
      boxShadow: {
        panel: "0 14px 40px rgba(20, 23, 31, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
