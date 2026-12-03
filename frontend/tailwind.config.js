/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mart: {
          blue: '#2874f0',
          darkblue: '#174ea6',
          green: '#16a34a',
          darkgreen: '#15803d',
          yellow: '#ff9f00',
          orange: '#fb641b',
          red: '#e11d48',
          gray: '#f1f3f6',
          dark: '#0f172a',
          card: '#ffffff'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
