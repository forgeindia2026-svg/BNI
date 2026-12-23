/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef2f2',
          100: '#fee2e2',
          600: '#c81e1e',
          700: '#9b1c1c',
          800: '#771d1d',
        },
      },
    },
  },
  plugins: [],
};
