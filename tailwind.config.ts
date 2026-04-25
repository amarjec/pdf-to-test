import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./context/**/*.{js,ts,jsx,tsx,mdx}",
    "./types/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        mist: "#eef4ff",
        sky: "#d6ecff",
        brand: "#0f6fff",
        brandDark: "#094db2",
        success: "#0d9f6e",
        danger: "#d92d20",
        warning: "#f79009"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(8, 17, 31, 0.12)"
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at 1px 1px, rgba(15,111,255,0.08) 1px, transparent 0)"
      }
    }
  },
  plugins: []
};

export default config;
