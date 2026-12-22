import { calcSize } from '@/utils/normalize';
import { fileUrl } from '@/api/setup';
import type { Anuncio } from '@/model/anuncio';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';
import { CAPA } from './ConteudoCard';
import Card, { IconTile } from './Card';
import Txt from './Txt';

export default function AnuncioCard({ anuncio: a }: { anuncio: Anuncio }) {
  const navigation = useNavigation();
  return (
    <Card onPress={() => navigation.navigate('Anuncio', { id: a.id })} label={`Anúncio: ${a.titulo}`}>
      <View className="flex-row items-center gap-[14pxw]">
        {a.imagem ? <Image className="w-[116pxw] rounded-[14pxw]" style={CAPA} source={fileUrl(a.imagem)} contentFit="cover" /> : <IconTile icon="megaphone" tone="warning" size={calcSize(54, 'w')} />}
        <View className="flex-1 gap-[2pxh]">
          <Txt variant="strong" numberOfLines={2}>{a.titulo}</Txt>
          <Txt variant="small" numberOfLines={2}>{a.descricao}</Txt>
        </View>
      </View>
    </Card>
  );
}
