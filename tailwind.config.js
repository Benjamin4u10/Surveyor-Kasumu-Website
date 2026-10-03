/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nis: {
          green: '#006837',
          darkgreen: '#003d21', // Darker, richer
          deep: '#031209', // Almost black-green for backgrounds
          gold: '#C5A059', // Muted, sophisticated gold
          goldlight: '#E6D3A3',
          light: '#F8F9F8', // Softer off-white
          dark: '#0A0E0B',
          slate: '#1E293B',
          gray: '#64748B'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Syne', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'nis-glow': '0 0 40px -10px rgba(0, 104, 55, 0.3)',
        'gold-glow': '0 0 30px -5px rgba(197, 160, 89, 0.25)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      letterSpacing: {
        tighter: '-0.04em',
        tight: '-0.02em',
      }
    },
  },
  plugins: [],
}
