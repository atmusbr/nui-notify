/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      keyframes: {
        progressbar: {
          "0%": { width: "100%" },
          to: { width: "0%" },
        },
        progresscircle: {
          "0%": { strokeDashoffset: "var(--total-progress)" },
          to: { strokeDashoffset: "var(--minimum-progress)" },
        },
      },
      animation: {
        progressbar: "progressbar var(--timeout, 5s) linear",
        progresscircle: "progresscircle var(--timeout, 5s) linear",
      },
    },
  },
  plugins: [],
};
