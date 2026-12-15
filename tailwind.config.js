/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#07172C',
          900: '#0A2342',
          800: '#112D4E',
          700: '#1B3F6B',
        },
        gold: {
          400: '#F6C96B',
          500: '#F2B94B',
          600: '#D99B26',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
