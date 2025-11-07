/** @type {import('tailwindcss').Config} */
module.exports = {
  mode: 'jit',
  content: ['./src/**/*.{js,jsx,ts,tsx}', './next.config.js'],
  purge: ['./src/**/*.{js,jsx,ts,tsx}', './next.config.js'],
  theme: {
    extend: {},
  },
  plugins: [],
};
