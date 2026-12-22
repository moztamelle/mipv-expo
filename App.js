import RootRoutes from '@/routes/root-routes';
import { useFonts } from 'expo-font';
import { NativeWindStyleSheet } from 'nativewind';
import React from 'react';

// No navegador (só para desenvolver), as classes também dão estilos nativos
NativeWindStyleSheet.setOutput({ default: 'native' });

// Ficheiro a ficheiro: o index do pacote traria os nove pesos para dentro da app
const fonts = {
  Inter_400Regular: require('@expo-google-fonts/inter/Inter_400Regular.ttf'),
  Inter_500Medium: require('@expo-google-fonts/inter/Inter_500Medium.ttf'),
  Inter_600SemiBold: require('@expo-google-fonts/inter/Inter_600SemiBold.ttf'),
  Inter_700Bold: require('@expo-google-fonts/inter/Inter_700Bold.ttf'),
};

export default function App() {
  const [loaded, error] = useFonts(fonts);
  if (!loaded && !error) return null;
  return <RootRoutes />;
}
