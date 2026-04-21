/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f8ff',
          100: '#dce8ff',
          500: '#2358d6',
          700: '#12368c',
        },
      },
    },
  },
  plugins: [],
};
