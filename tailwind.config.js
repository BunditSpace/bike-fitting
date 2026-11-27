/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cycling: {
          dark: '#0f172a',
          card: '#1e293b',
          accent: '#22c55e',
          warning: '#f59e0b',
          danger: '#ef4444',
          sky: '#0284c7'
        }
      }
    },
  },
  plugins: [],
}

