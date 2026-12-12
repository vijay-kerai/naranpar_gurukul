/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#D97706',
          hover: '#B45309',
          secondary: '#F59E0B',
          light: '#FFF3DF',
        },
        page: '#FAF8F4',
        ink: {
          DEFAULT: '#1C1917',
          muted: '#78716C',
        },
        line: '#E7E0D6',
        present: '#15803D',
        absent: '#DC2626',
        leave: '#EA580C',
        unmarked: '#94A3B8',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 25, 23, 0.04), 0 4px 12px rgba(28, 25, 23, 0.04)',
      },
      spacing: {
        nav: '64px',
        sidebar: '220px',
      },
      maxWidth: {
        content: '1280px',
      },
    },
  },
  plugins: [],
}
