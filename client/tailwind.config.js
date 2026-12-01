/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        coral: {
          400: '#ff7a92',
          500: '#ff5470',
          600: '#e8385a',
        },
        ink: {
          50: '#f6f7fb',
          100: '#eceef5',
          200: '#d7dbe8',
          300: '#b3bad0',
          400: '#8792b1',
          500: '#667296',
          600: '#4e5878',
          700: '#3e4660',
          800: '#2b3045',
          900: '#191d2d',
          950: '#0d101b',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(24, 26, 56, 0.14)',
        glow: '0 18px 50px -16px rgba(99, 102, 241, 0.55)',
        card: '0 1px 2px rgba(16, 18, 40, 0.04), 0 12px 30px -18px rgba(16, 18, 40, 0.2)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.8s infinite',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
