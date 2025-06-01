/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,ts,tsx}', './components/**/*.{js,ts,tsx}', './app/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        fredoka: ['Fredoka', 'sans-serif'],
      },
      colors: {
        primary: 'rgb(183, 215, 152)',
        secondary: 'rgb(129, 189, 118)',
        background: 'rgb(251, 249, 236)',
        accent: 'rgb(222, 111, 109)',
        textDark: 'rgb( 74,  74,  74)',
        textLight: 'rgb(255, 250, 250)',
        darkBrown: 'rgb(71, 23, 24)',
        yellow: 'rgb(255, 239, 189)',
      },
    },
  },
  plugins: [],
};
