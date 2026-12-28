/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        night: '#12163A',
        dusk: '#2A2C5E',
        moon: '#F1EDF7',
        paper: '#EAE5F0',
        crease: '#D3CCDF',
      },
      fontFamily: {
        display: ['Grenze_500Medium'],
        sans: ['AlegreyaSans_400Regular'],
        bold: ['AlegreyaSans_700Bold'],
      },
    },
  },
};
