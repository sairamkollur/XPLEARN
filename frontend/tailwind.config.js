/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      boxShadow: {
    'glow': '0 0 0 1px rgba(124, 58, 237, 0.5), 0 0 20px rgba(124, 58, 237, 0.1)',
      },
      colors: {
        bg: { primary: '#070711', secondary: '#0d0d1a', card: '#11111f' },
        purple: { DEFAULT: '#8b5cf6', dark: '#7c3aed', light: '#a78bfa' },
        pink: { DEFAULT: '#ec4899', light: '#f472b6' },
        cyan: { DEFAULT: '#06b6d4', light: '#22d3ee' },
        border: { DEFAULT: 'rgba(139,92,246,0.15)', hover: 'rgba(139,92,246,0.4)' },
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px', '3xl': '24px', '4xl': '32px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'gradient': 'gradient-shift 5s ease infinite',
      }
      
    },
  },
  plugins: [],
}