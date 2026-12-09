/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.tsx', './components/**/*.tsx', './aiims/**/*.tsx', './services/**/*.ts'],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#1e3a8a', // A deep blue
        'brand-secondary': '#3b82f6', // A lighter, friendly blue
        'brand-accent': '#f59e0b', // A warm amber for accents/warnings
        'severity-high': '#dc2626', // Red-600
        'severity-medium': '#f97316', // Orange-500
        'severity-low': '#16a34a', // Green-600
      },
    },
  },
  plugins: [],
};
