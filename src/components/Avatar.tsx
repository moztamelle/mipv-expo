import { calcSize } from '@/utils/normalize';
import { fileUrl } from '@/api/setup';
import { FONT, TONES } from '@/constants/theme';
import { initials } from '@/utils/format';
import { Image } from 'expo-image';
import React from 'react';
import { Text, View } from 'react-native';

const PALETTE = [TONES.info, TONES.violet, TONES.success, TONES.warning, TONES.danger];

/** Foto de perfil ou, sem foto, as iniciais do nome. */
export default function Avatar({ name, photo, size = calcSize(44, 'w') }: { name: string; photo?: string | null; size?: number }) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (photo) return <Image source={fileUrl(photo)} style={round} contentFit="cover" accessibilityLabel={`Foto de ${name}`} />;
  const tone = PALETTE[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % PALETTE.length];
  return (
    <View style={[round, { backgroundColor: tone.soft, alignItems: 'center', justifyContent: 'center' }]}>
      <Text allowFontScaling={false} style={{ color: tone.text, fontFamily: FONT[700], fontSize: size * 0.36 }}>{initials(name)}</Text>
    </View>
  );
}
