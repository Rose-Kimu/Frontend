/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2663eb',
        secondary: '#303972',
        'text-primary': '#1e1e1e',
        'text-secondary': '#828282',
        'input-bg': '#f8f8f8',
        border: '#e4e4e4',
        'border-active': '#2663eb',
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
