import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { ink: "#17221e", muted: "#68756f", canvas: "#f6f8f5", brand: "#176b50", "brand-soft": "#e5f2eb" },
    boxShadow: { soft: "0 18px 50px rgba(24, 48, 37, 0.08)" }
  } },
  plugins: []
};
export default config;
