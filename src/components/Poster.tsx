import { fileUrl } from '@/api/setup';
import { colors } from '@/constants/theme';
import { calcSize } from '@/utils/normalize';
import { Image } from 'expo-image';
import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CAPA } from './ConteudoCard';
import { Watermark } from './Screen';

/**
 * Topo de um evento ou de uma postagem: o cartaz inteiro sobre ele próprio desfocado ou, sem cartaz, o azul da igreja.
 * O cartaz continua por baixo da folha, para os cantos arredondados mostrarem a imagem.
 */
export default function Poster({ imagem, children }: { imagem: string | null; children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  if (imagem) {
    return (
      <View className="w-full overflow-hidden" style={{ paddingTop: top, backgroundColor: colors.primary }}>
        <Image source={fileUrl(imagem)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.55 }} contentFit="cover" blurRadius={24} />
        <Image source={fileUrl(imagem)} style={[{ width: '100%' }, CAPA]} contentFit="contain" accessibilityLabel="Cartaz" />
      </View>
    );
  }
  return (
    <View className="w-full overflow-hidden px-[20pxw]" style={{ backgroundColor: colors.primary, paddingTop: top + calcSize(72, 'h'), paddingBottom: calcSize(48, 'w') }}>
      <Watermark size={calcSize(270, 'w')} />
      {children}
    </View>
  );
}
