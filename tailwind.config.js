/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18332d",
        forest: "#123c33",
        mint: "#d9eee5",
        canvas: "#f5f6f2",
        muted: "#74827b",
        line: "#e6eae4",
        coral: "#c85442"
      },
      boxShadow: {
        lift: "0 12px 34px rgba(22, 49, 40, .08)"
      }
    }
  },
  plugins: []
};
