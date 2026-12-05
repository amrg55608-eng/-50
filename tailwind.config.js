/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Tajawal', 'system-ui', 'sans-serif'],
      },
      colors: {
        medical: {
          50: '#f0f9f9',
          100: '#d9eeee',
          200: '#b3dcdc',
          300: '#80c2c2',
          400: '#4aa3a4',
          500: '#2d8586',
          600: '#1f6a6c',
          700: '#1a5557',
          800: '#174547',
          900: '#163c3e',
          navy: '#1b3a4b',
        },
        bg: '#f6f7f9',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
      },
    },
  },
  plugins: [],
}