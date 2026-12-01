export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        stone: '#1c1915',
        limestone: '#f4efe6',
        pine: '#1f3d32',
        copper: '#c4622d',
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
