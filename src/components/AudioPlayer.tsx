import { colors } from '@/constants/theme';
import type { Multimedia } from '@/model/multimedia';
import { calcSize } from '@/utils/normalize';
import useAudio from '@/zustand/audio';
import { useNavigation } from '@react-navigation/native';
import React, { type ReactNode, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Capa, CAPA } from './ConteudoCard';
import Icon from './Icon';
import { BackButton, Watermark } from './Screen';
import SeekBar from './SeekBar';
import Sheet from './Sheet';
import Txt from './Txt';

function Control({ label, onPress, children, disabled }: { label: string; onPress: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} hitSlop={6} className="h-[64pxw] w-[64pxw] items-center justify-center">
      {children}
    </Pressable>
  );
}

/** Leitor dos áudios, em ecrã inteiro: avança para qualquer momento, continua ao sair e retoma onde ficou (ver zustand/audio). children: o que aparece em "Sobre este áudio". */
export default function AudioPlayer({ item, children }: { item: Multimedia; children: ReactNode }) {
  const audio = useAudio();
  const [info, setInfo] = useState(false);
  const { top, bottom } = useSafeAreaInsets();
  const navigation = useNavigation();
  const { open } = audio;
  useEffect(() => open(item), [item, open]);
  // Ao sair em pausa, o áudio fecha-se (o ponto fica guardado); a tocar, passa para o leitor pequeno
  useEffect(
    () => () => {
      const { playing: on, wanted, close } = useAudio.getState();
      if (!on && !wanted) close();
    },
    []
  );

  // Pode estar outro áudio a tocar: este só o substitui quando se carrega em "Ouvir"
  const mine = audio.item?.id === item.id;
  const position = mine ? audio.position : (audio.saved[item.id] ?? 0);
  const duration = mine ? audio.duration : 0;
  const playing = mine && audio.playing;
  const waiting = mine && audio.wanted && !playing;
  const ready = duration > 0;

  return (
    <View className="flex-1 overflow-hidden bg-primary" style={{ paddingTop: top, paddingBottom: bottom + calcSize(24, 'h') }}>
      <Watermark size={calcSize(330, 'w')} />
      <View className="flex-row items-center justify-between px-[16pxw] pt-[24pxh]">
        <BackButton onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))} />
        <Pressable accessibilityRole="button" accessibilityLabel="Sobre este áudio" onPress={() => setInfo(true)} hitSlop={4} className="h-[42pxw] w-[42pxw] items-center justify-center">
          <Icon name="info" size={calcSize(24, 'w')} color={colors.white} />
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center px-[24pxw] py-[16pxh]">
        {item.capa || item.miniatura_url ? (
          <View className="w-full overflow-hidden rounded-[22pxw]"><Capa className="w-full" style={CAPA} item={item} /></View>
        ) : (
          <View className="h-[190pxw] w-[190pxw] items-center justify-center" style={{ borderRadius: calcSize(95, 'w'), backgroundColor: 'rgba(255,255,255,0.1)' }}>
            <Icon name="music" size={calcSize(84, 'w')} color={colors.white} />
          </View>
        )}
      </View>

      <View className="px-[24pxw] gap-[22pxh]">
        <View className="gap-[6pxh]">
          <Txt className="text-white text-center text-[25pxw] leading-[33pxw]" variant="title" accessibilityRole="header" numberOfLines={3}>{item.titulo}</Txt>
          {item.pregador && <Txt className="text-white text-center opacity-90" variant="muted" numberOfLines={1}>{item.pregador}</Txt>}
        </View>
        {mine && audio.failed && <Txt className="text-white text-center" variant="muted" accessibilityRole="alert">Não foi possível tocar este áudio. Verifique a internet e toque outra vez.</Txt>}
        <SeekBar position={position} duration={duration} onSeek={audio.seek} />
        <View className="flex-row items-center justify-center gap-[34pxw]">
          <Control label="Recuar 30 segundos" disabled={!ready} onPress={() => audio.seek(position - 30)}>
            <Icon name="back30" size={calcSize(34, 'w')} color={colors.white} />
            <Txt className="text-white" variant="small">30 s</Txt>
          </Control>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing || waiting ? 'Pausar' : 'Ouvir'}
            accessibilityState={{ busy: waiting }}
            onPress={() => audio.toggle(item)}
            className="h-[80pxw] w-[80pxw] items-center justify-center"
            style={{ backgroundColor: colors.white, borderRadius: calcSize(40, 'w') }}
          >
            {waiting ? <ActivityIndicator color={colors.primary} size="large" /> : <Icon name={playing ? 'pause' : 'playSolid'} size={calcSize(36, 'w')} color={colors.primary} />}
          </Pressable>
          <Control label="Avançar 30 segundos" disabled={!ready} onPress={() => audio.seek(position + 30)}>
            <Icon name="forward30" size={calcSize(34, 'w')} color={colors.white} />
            <Txt className="text-white" variant="small">30 s</Txt>
          </Control>
        </View>
      </View>
      {info && <Sheet title="Sobre este áudio" onClose={() => setInfo(false)}>{children}</Sheet>}
    </View>
  );
}
