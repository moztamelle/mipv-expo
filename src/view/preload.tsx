import { colors, IGREJA } from '@/constants/theme';
import Txt from '@/components/Txt';
import { resetToTabs } from '@/routes/navigation-ref';
import useAppInfo from '@/zustand/app-info';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Abertura: recupera a sessão guardada. Quem não tem conta entra como visitante. */
export default function Preload() {
  const restore = useAppInfo((s) => s.restore);
  useEffect(() => {
    void restore().finally(resetToTabs);
  }, [restore]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
    <View className="flex-1 items-center justify-center p-[32pxw] gap-[18pxh]">
      <StatusBar style="dark" />
      <Image className="w-[130pxw] h-[130pxw]" source={require('@assets/logo.png')} contentFit="contain" />
      <Txt className="text-center text-primary" variant="h2">{IGREJA}</Txt>
      <ActivityIndicator color={colors.primary} />
    </View>
    </SafeAreaView>
  );
}
