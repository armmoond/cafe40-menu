/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coffee: "#3f2916",
        cream: "#f7f0e6",
        forest: "#24402e",
        "rolex-green": "#0c3b2e",
        "rolex-green-dark": "#06251c",
        "lux-gold": "#c5a253",
        "lux-gold-light": "#e5c97a",
        "onyx": "#0f1110",
        "charcoal": "#1b1d1c",
        "pearl": "#f4f1ea",
      },
    },
  },
  plugins: [],
};
