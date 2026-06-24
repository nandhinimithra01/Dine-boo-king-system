/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fbf7e6',
          100: '#f4e9be',
          200: '#ebd992',
          300: '#e1c662',
          400: '#d9b63c',
          500: '#bfa025',
          600: '#957d1b',
          700: '#6b5913',
          800: '#41360a',
          900: '#191502',
        },
        darkbg: '#0B0F19',
        cardbg: 'rgba(17, 24, 39, 0.7)',
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
