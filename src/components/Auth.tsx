import { colors, IGREJA } from '@/constants/theme';
import { calcSize } from '@/utils/normalize';
import { Image } from 'expo-image';
import React, { type ReactNode } from 'react';
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native';
import Txt from './Txt';

/** Conteúdo das telas de conta (entrar, criar, recuperar): centrado, com margens largas e a igreja em cima. */
export function AuthBody({ text, small, children }: { text: ReactNode; small?: boolean; children: ReactNode }) {
  const size = calcSize(small ? 78 : 104, 'w');
  return (
    <View className="flex-1 justify-center px-[20pxw] gap-[28pxh]">
      <View className="items-center gap-[8pxh]">
        <Image style={{ width: size, height: size }} source={require('@assets/logo.png')} contentFit="contain" />
        <Txt className="text-center" variant="h2">{IGREJA.replace(' Palavra', '\nPalavra')}</Txt>
        <Txt className="text-center" variant="muted">{text}</Txt>
      </View>
      {children}
    </View>
  );
}

/** Acção secundária, só em texto, com área de toque folgada. */
export function TextLink({ title, onPress, disabled, style }: { title: string; onPress: () => void; disabled?: boolean; className?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="link" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} hitSlop={8} className="justify-center min-h-[44pxh]" style={style}>
      <Txt className="font-inter-600" variant="label" style={{ color: disabled ? colors.muted : colors.primary }}>{title}</Txt>
    </Pressable>
  );
}

/** "Já tem conta? Entrar" */
export const AuthSwitch = ({ question, title, onPress }: { question: string; title: string; onPress: () => void }) => (
  <View className="flex-row flex-wrap items-center justify-center gap-[6pxw]">
    <Txt variant="muted">{question}</Txt>
    <TextLink title={title} onPress={onPress} />
  </View>
);
