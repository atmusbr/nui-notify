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
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
      },
      backgroundImage: {
        default:
          "linear-gradient(to bottom right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / var(--tw-bg-opacity, 0.9)))",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, #c8c8c8, hsla(0, 0%, 78%, 0) 75%)",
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
