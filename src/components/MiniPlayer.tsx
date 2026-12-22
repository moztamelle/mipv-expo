import { colors } from '@/constants/theme';
import { calcSize } from '@/utils/normalize';
import { clock } from '@/utils/time';
import useAudio from '@/zustand/audio';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Icon from './Icon';
import Txt from './Txt';

/** O áudio que está aberto, por cima da barra: toca-se para voltar ao leitor. */
export default function MiniPlayer() {
  const navigation = useNavigation();
  const { item, position, duration, playing, wanted, toggle, close } = useAudio();
  // Aberto mas nunca tocado: não há nada para controlar
  if (!item || (!playing && !wanted && position < 1)) return null;
  return (
    <View className="overflow-hidden rounded-[18pxw] bg-primary mb-[8pxh]">
      <View className="flex-row items-center pl-[14pxw] pr-[4pxw] py-[6pxh]">
        <Pressable accessibilityRole="button" accessibilityLabel={`Abrir o leitor: ${item.titulo}`} onPress={() => navigation.navigate('Conteudo', { id: item.id })} className="flex-1 flex-row items-center gap-[12pxw]">
          <Icon name="music" color={colors.accent} />
          <View className="flex-1">
            <Txt className="text-white" variant="label" numberOfLines={1}>{item.titulo}</Txt>
            <Txt className="text-white opacity-90" variant="small" numberOfLines={1}>{clock(position)}{duration ? ` de ${clock(duration)}` : ''}</Txt>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={playing || wanted ? 'Pausar' : 'Ouvir'} onPress={() => toggle(item)} className="h-[46pxw] w-[46pxw] items-center justify-center">
          {wanted && !playing ? <ActivityIndicator color={colors.white} /> : <Icon name={playing ? 'pause' : 'playSolid'} color={colors.white} />}
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar o áudio" onPress={close} className="h-[46pxw] w-[46pxw] items-center justify-center">
          <Icon name="x" size={calcSize(20, 'w')} color={colors.white} />
        </Pressable>
      </View>
      <View className="h-[3pxh]" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
        <View style={{ height: '100%', width: `${duration ? Math.min(100, (position / duration) * 100) : 0}%`, backgroundColor: colors.accent }} />
      </View>
    </View>
  );
}
