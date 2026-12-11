/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        akaya: ['"Akaya Kanadaka"', 'cursive'],
        inter: ['"Inter Tight"', 'sans-serif'],
      },
      colors: {
        kmForest: '#237A45',
        kmGreen: '#2E7D32',
        kmSoft: '#EAF5E9',
        kmDark: '#0F2A1D',
        kmTextDark: '#203329',
        kmMuted: '#78877C',
      },
    },
  },
  plugins: [],
};
