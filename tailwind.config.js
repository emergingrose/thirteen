/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        night: '#12163A',
        peach: '#FFD9C2',
        paper: '#FFF8F3',
        crease: '#F1E2DA',
      },
      fontFamily: {
        display: ['Grenze_500Medium'],
        sans: ['AlegreyaSans_400Regular'],
        bold: ['AlegreyaSans_700Bold'],
      },
    },
  },
};
