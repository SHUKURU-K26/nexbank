/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy:    { DEFAULT: '#0A1628', 2: '#0F2040', 3: '#162B55' },
        slate:   { DEFAULT: '#1E3A6E', 2: '#243F78' },
        gold:    { DEFAULT: '#C9A84C', light: '#F0D080', dark: '#A07830' },
        accent:  '#4A9EFF',
        success: '#2DD4BF',
        danger:  '#F87171',
        warn:    '#F59E0B',
        surface: { DEFAULT: '#162848', 2: '#1E3560', 3: '#243F78' },
        muted:   { DEFAULT: '#B8C8E8', 2: '#7A9AC8' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      borderRadius: { card: '14px', modal: '20px' },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.3)',
        glow: '0 0 40px rgba(201,168,76,0.15)',
        modal: '0 24px 80px rgba(0,0,0,0.5)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'ticker': 'ticker 35s linear infinite',
        'fadeUp': 'fadeUp 0.6s ease both',
        'slideUp': 'slideUp 0.3s ease both',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        float:   { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        ticker:  { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        fadeUp:  { from: { opacity: 0, transform: 'translateY(24px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideUp: { from: { opacity: 0, transform: 'translateY(32px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}