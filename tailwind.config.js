
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['Martian Mono Variable', 'Courier New', 'monospace'],
      },
      colors: {
        'hacker-green': '#33FF33',
      }
    },
  },
  plugins: [],
};
