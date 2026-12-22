import { calcSize } from '@/utils/normalize';
import { fileUrl } from '@/api/setup';
import { AREAS } from '@/constants/theme';
import type { Multimedia } from '@/model/multimedia';
import { formatDay } from '@/utils/format';
import { useNavigation } from '@react-navigation/native';
import { Image, type ImageStyle } from 'expo-image';
import React, { useState } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';
import Card from './Card';
import Icon from './Icon';
import Txt from './Txt';

/** Proporção de todas as capas. */
export const CAPA = { aspectRatio: 16 / 9 };

/** Capa carregada, miniatura do link ou, sem nenhuma, um ícone. */
export function Capa({ item, style }: { item: Multimedia; className?: string; style?: StyleProp<ImageStyle> }) {
  const [failed, setFailed] = useState(false);
  const uri = item.capa ? fileUrl(item.capa) : item.miniatura_url;
  if (uri && !failed) return <Image source={uri} style={style} contentFit="cover" onError={() => setFailed(true)} />;
  return (
    <View className="items-center justify-center" style={[style as StyleProp<ViewStyle>, { backgroundColor: AREAS.multimedia.soft }]}>
      <Icon name={item.tipo === 'AUDIO' ? 'music' : 'play'} size={calcSize(30, 'w')} color={AREAS.multimedia.icon} />
    </View>
  );
}

export default function ConteudoCard({ item }: { item: Multimedia }) {
  const navigation = useNavigation();
  return (
    <Card className="p-[10pxw]" onPress={() => navigation.navigate('Conteudo', { id: item.id })} label={`${item.tipo === 'AUDIO' ? 'Áudio' : 'Vídeo'}: ${item.titulo}`}>
      <View className="flex-row items-center gap-[14pxw]">
        <Capa className="w-[116pxw] rounded-[14pxw]" style={CAPA} item={item} />
        <View className="flex-1 gap-[2pxh]">
          <Txt variant="strong" numberOfLines={1}>{item.titulo}</Txt>
          <Txt variant="small" numberOfLines={1}>{item.pregador ?? item.tipo_culto}</Txt>
          <Txt variant="small" numberOfLines={1}>{item.tipo === 'AUDIO' ? 'Áudio' : 'Vídeo'} · {formatDay(item.data_culto)}</Txt>
        </View>
      </View>
    </Card>
  );
}
