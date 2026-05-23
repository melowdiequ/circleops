/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0B0D19',
          card: '#12162C',
          border: '#222744',
          violet: '#7C3AED',
          teal: '#06B6D4',
        }
      }
    },
  },
  plugins: [],
}
