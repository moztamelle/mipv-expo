import { fileUrl } from '@/api/setup';
import type { Postagem } from '@/model/postagem';
import { formatDay } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';
import Card, { IconTile } from './Card';
import { CAPA } from './ConteudoCard';
import Txt from './Txt';

export default function PostagemCard({ postagem: p }: { postagem: Postagem }) {
  const navigation = useNavigation();
  return (
    <Card onPress={() => navigation.navigate('Postagem', { id: p.id })} label={`Postagem: ${p.titulo}`}>
      <View className="flex-row items-center gap-[14pxw]">
        {p.capa ? <Image className="w-[116pxw] rounded-[14pxw]" style={CAPA} source={fileUrl(p.capa)} contentFit="cover" /> : <IconTile icon="image" tone="warning" size={calcSize(54, 'w')} />}
        <View className="flex-1 gap-[2pxh]">
          <Txt variant="strong" numberOfLines={2}>{p.titulo}</Txt>
          <Txt variant="small" numberOfLines={2}>{p.descricao}</Txt>
          <Txt variant="small" className="opacity-70">{[formatDay(p.publicado_em), p.total_fotos ? `${p.total_fotos} ${p.total_fotos === 1 ? 'foto' : 'fotos'}` : ''].filter(Boolean).join(' · ')}</Txt>
        </View>
      </View>
    </Card>
  );
}
