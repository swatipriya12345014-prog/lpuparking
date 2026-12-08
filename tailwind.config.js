/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brandnavy: {
          50: '#eef4fb',
          100: '#dce8f6',
          600: '#164b7e',
          700: '#0d3b66',
          800: '#0a2e52',
          900: '#071f38',
        },
        iceblue: {
          50: '#f4f8ff',
          100: '#eaf2ff',
          200: '#d7e6ff',
        },
        navy: {
          50: '#f1f5f9',
          100: '#e2e8f0',
          700: '#1e293b',
          800: '#152033',
          900: '#0f172a',
          950: '#090e1a',
        },
        electric: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        parkgreen: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(13, 59, 102, 0.06), 0 1px 4px -1px rgba(13, 59, 102, 0.04)',
        card: '0 10px 30px -6px rgba(13, 59, 102, 0.10)',
      },
    },
  },
  plugins: [],
};
