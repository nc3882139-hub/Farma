/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: 'var(--color-primary)',
        leaf: 'var(--color-accent)',
        warm: 'var(--color-warm)',
        charcoal: 'var(--color-charcoal)',
      },
      borderRadius: { '2xl': '1rem' },
      boxShadow: { card: '0 10px 30px rgba(31,41,55,.08)' },
    },
  },
  plugins: [],
}
