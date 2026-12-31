/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        botanical: {
          50: '#F1F7F4',
          100: '#DCECE4',
          200: '#B8DAC9',
          300: '#85BFA5',
          400: '#4E9E7D',
          500: '#2A7F5E',
          600: '#1F6E50',
          700: '#185740',
          800: '#144433',
          900: '#103528',
          950: '#092018',
        },
        jasmine: {
          50: '#FEFDFB',
          100: '#FCFBF7',
          200: '#F6F3EA',
          300: '#ECE6D6',
          400: '#DDD4BE',
        },
        marigold: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
        },
        ink: {
          DEFAULT: '#13221C',
          muted: '#42564D',
          subtle: '#64766E',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
        kannada: ['"Noto Sans Kannada"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 53, 40, 0.04), 0 4px 14px rgba(16, 53, 40, 0.05)',
        soft: '0 2px 8px rgba(16, 53, 40, 0.06)',
      },
    },
  },
  plugins: [],
};
