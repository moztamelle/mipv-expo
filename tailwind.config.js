/** Cores iguais às do site (mipv-web/src/index.css). */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      white: '#ffffff',
      primary: '#1f2352',
      'primary-hover': '#2f3578',
      'primary-soft': '#eceefa',
      accent: '#f4c451',
      ink: '#171a2e',
      muted: '#5b6078',
      border: '#e4e7f0',
      field: '#cfd4e3',
      page: '#f5f6fb',
      success: '#166534',
      danger: '#b91c1c',
    },
    fontFamily: {
      'inter-400': 'Inter_400Regular',
      'inter-500': 'Inter_500Medium',
      'inter-600': 'Inter_600SemiBold',
      'inter-700': 'Inter_700Bold',
    },
    extend: {},
  },
  plugins: [],
};
