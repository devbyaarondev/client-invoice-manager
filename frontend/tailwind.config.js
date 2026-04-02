/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['Nunito Sans', 'sans-serif'],
      },
      colors: {
        blue: {
          matte: '#5B8DB8',
          light: '#EAF2F8',
          mid: '#A8C8E1',
          dark: '#3D6E93',
        },
        rose: {
          matte: '#C9848A',
          light: '#F7EEEF',
          mid: '#E4B5B9',
          dark: '#A5626A',
        },
        surface: '#F8F7F5',
        card: '#FFFFFF',
      },
    },
  },
  plugins: [],
}
