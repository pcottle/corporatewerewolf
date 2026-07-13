/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}", "./shared/**/*.ts"],
  theme: {
    extend: {
      colors: {
        night: {
          950: "#07090F",
          900: "#0B0E14",
          800: "#12161F",
          700: "#1A202C",
          600: "#242C3B",
        },
        moon: {
          100: "#F2F4F8",
          200: "#DDE2EA",
          400: "#A9B2C1",
          500: "#7C8698",
        },
        blood: {
          400: "#FF5C5C",
          500: "#E63946",
          600: "#C42834",
          900: "#3D0E13",
        },
        badge: {
          400: "#FFC94D",
          500: "#F0A821",
        },
        clean: {
          400: "#4ADE80",
          500: "#22C55E",
        },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 12px 0 rgba(230, 57, 70, 0.35)" },
          "50%": { boxShadow: "0 0 28px 4px rgba(230, 57, 70, 0.6)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "flip-in": {
          "0%": { transform: "rotateY(90deg)", opacity: "0" },
          "100%": { transform: "rotateY(0deg)", opacity: "1" },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        "flip-in": "flip-in 0.45s ease-out both",
      },
    },
  },
  plugins: [],
};
