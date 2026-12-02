/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAFAF9',
        ink: '#0F172A',
        line: '#E2E8F0',
        cobalt: '#1D4ED8',
        amber: '#D97706',
        emerald: '#15803D',
        crimson: '#B91C1C',
        muted: '#475569',
        faint: '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Crimson Pro"', 'Newsreader', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        sheet: '0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -18px rgba(15, 23, 42, 0.28)',
        lift: '0 1px 0 rgba(15,23,42,0.04), 0 10px 24px -16px rgba(15,23,42,0.35)',
      },
      maxWidth: {
        sheet: '8.5in',
      },
    },
  },
  plugins: [],
};
