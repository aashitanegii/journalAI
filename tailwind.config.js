export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF9F6',
        charcoal: '#3C3434',
        oak: '#2C2420',
        amber: '#C4A882',
        sienna: '#9E7B5A',
        sage: '#8AAB84',
        gold: '#D4AF37'
      },
      boxShadow: {
        glass: '0 16px 40px rgba(0, 0, 0, 0.08)'
      },
      backdropBlur: {
        xs: '2px'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'serif']
      }
    }
  },
  plugins: []
}
