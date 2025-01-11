const defaultTheme = require('tailwindcss/defaultTheme')
const colors = require('tailwindcss/colors')

module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
    './node_modules/@apideck/components/**/*.js'
  ],
  theme: {
    extend: {
      fontFamily: {
        'basier-circle': ['Basier Circle', ...defaultTheme.fontFamily.sans]
      },
      colors: {
        gray: colors.slate,
        primary: {
          50: '#f6f7fe',
          100: '#f2f3fd',
          200: '#e0e1fa',
          300: '#c9c8f4',
          400: '#aba4ea',
          500: '#9182de',
          600: '#775ad8',
          700: '#6434d5',
          800: '#5922b9',
          900: '#5a1aa8'
        },
        text_color: {
          primary: colors.slate[900],
          secondary: colors.slate[600],
          tertiary: colors.slate[500],
          inverted: colors.white
        },
        bg_color: {
          page: colors.slate[50],
          sidebar: colors.slate[200],
          hover: colors.slate[300],
          messagebox: '#e7e7e6',
          button: {
            primary: colors.slate[900],
            'primary-hover': colors.slate[800],
            secondary: colors.white,
            'secondary-hover': colors.slate[100]
          }
        },
        border_color: {
          primary: colors.slate[300],
          secondary: colors.slate[200],
          inverted: colors.white,
          messagebox: colors.slate[200],
          messagebox_dark: colors.slate[50]
        }
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
}
