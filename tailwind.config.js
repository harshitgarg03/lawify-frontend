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
          50: '#f6f8f6',
          100: '#e8ede7',
          200: '#d1dccf',
          300: '#b4c5b1',
          400: '#8da58b',
          500: '#6b856a',
          600: '#546854',
          700: '#445445',
          800: '#384439',
          900: '#2f3930'
        },
        accent: {
          50: '#fdf9f3',
          100: '#faf2e6',
          200: '#f4e3c7',
          300: '#eccfa4',
          400: '#d4a574',
          500: '#c4955f',
          600: '#b18250',
          700: '#936a43',
          800: '#77573a',
          900: '#614831'
        },
        sage: {
          50: '#f6f8f6',
          100: '#e8ede7',
          200: '#d1dccf',
          300: '#b4c5b1',
          400: '#8da58b',
          500: '#6b856a',
          600: '#546854',
          700: '#445445',
          800: '#384439',
          900: '#2f3930'
        },
        text_color: {
          primary: '#2c2c2c',
          secondary: '#545454',
          tertiary: '#777777',
          inverted: colors.white
        },
        bg_color: {
          page: '#f8fafc',
          sidebar: '#f6f8f6',
          hover: '#e8ede7',
          messagebox: '#f6f8f6',
          button: {
            primary: '#8da58b',
            'primary-hover': '#6b856a',
            secondary: colors.white,
            'secondary-hover': '#f6f8f6'
          }
        },
        border_color: {
          primary: '#d1dccf',
          secondary: '#e8ede7',
          inverted: colors.white,
          messagebox: '#d1dccf',
          messagebox_dark: '#f6f8f6'
        },
        animation: {
          'tilt': 'tilt 10s infinite linear',
          'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
          'spin-slow': 'spin 3s linear infinite'
        },
        keyframes: {
          tilt: {
            '0%, 50%, 100%': {
              transform: 'rotate(0deg)',
            },
            '25%': {
              transform: 'rotate(1deg)',
            },
            '75%': {
              transform: 'rotate(-1deg)',
            },
          }
        }
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
}
