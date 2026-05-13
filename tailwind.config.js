/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '960px',
      xl: '1200px',
    },
    extend: {
      fontFamily: {
        display: ['"Caveat"', 'cursive'],
        body: ['"Inter"', '"VT323"', 'system-ui', 'sans-serif'],
        pixel: ['"Press Start 2P"', 'system-ui', 'monospace'],
        mono: ['"VT323"', 'monospace'],
      },
      colors: {
        ink: '#2A1F18',
        cream: '#F6EFE3',
        chalk: '#FFFCF6',
        pixel: '#2A1F18',
        accent: '#FF6B35',
        ember: {
          100: '#FFE4C8',
          300: '#FFB07A',
          500: '#FF8A4C',
          700: '#D85A2A',
          900: '#7A2A12',
        },
        coral:    { 300: '#FFB3A8', 500: '#FF7E73' },
        moss:     { 300: '#A9C99A', 500: '#6E9966' },
        twilight: { 500: '#7E6BBF', 700: '#4D3F8C' },
        screen:   {
          dark: '#0E1A12',
          frame: '#2A1F18',
          glass: '#9CC57C',
        },
      },
      boxShadow: {
        soft: '0 8px 24px -10px rgba(216, 90, 42, 0.25)',
        pixel: '3px 3px 0 0 #2A1F18',
        'pixel-sm': '2px 2px 0 0 #2A1F18',
      },
    },
  },
  plugins: [],
};
