import { TONES, type Tone } from '@/constants/theme';
import type { User } from '@/model/user';
import { preenchimento } from '@/utils/preenchimento';
import React from 'react';
import { View } from 'react-native';
import Card from './Card';
import Txt from './Txt';

/** Nível de preenchimento do perfil: percentagem e barra. Toque para completar. */
export default function PreenchimentoPerfil({ user, onPress }: { user: User; onPress: () => void }) {
  const percent = preenchimento(user);
  const tone: Tone = percent === 100 ? 'success' : percent >= 70 ? 'info' : percent >= 40 ? 'warning' : 'danger';
  const t = TONES[tone];
  return (
    <Card onPress={onPress} label={`Perfil preenchido a ${percent}%. Abrir os meus dados`}>
      <View className="gap-[8pxh]">
        <View className="flex-row items-center justify-between">
          <Txt variant="label">Perfil</Txt>
          <Txt variant="label" style={{ color: t.text }}>{percent}%</Txt>
        </View>
        <View className="h-[6pxh] rounded-full overflow-hidden" style={{ backgroundColor: t.soft }}>
          <View className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: t.dot }} />
        </View>
      </View>
    </Card>
  );
}
