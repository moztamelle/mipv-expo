import { fileUrl } from '@/api/setup';
import { colors } from '@/constants/theme';
import type { Postagem } from '@/model/postagem';
import { formatDay } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, View } from 'react-native';
import { CAPA } from './ConteudoCard';
import Icon from './Icon';
import { Watermark } from './Screen';
import Txt from './Txt';

/** Cartão da postagem, como no site: a capa em cima e, por baixo, título, data, fotos, resumo e "Ler mais". */
export default function PostagemCard({ postagem: p }: { postagem: Postagem }) {
  const navigation = useNavigation();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Postagem: ${p.titulo}`}
      onPress={() => navigation.navigate('Postagem', { id: p.id })}
      className="overflow-hidden rounded-[22pxw] bg-white"
      style={({ pressed }) => ({ borderWidth: 1, borderColor: colors.field, opacity: pressed ? 0.85 : 1 })}
    >
      {p.capa ? (
        <Image style={[{ width: '100%' }, CAPA]} source={fileUrl(p.capa)} contentFit="cover" accessibilityIgnoresInvertColors />
      ) : (
        // Sem capa: o azul da igreja com o ícone, como no topo da postagem
        <View className="w-full items-center justify-center overflow-hidden" style={[CAPA, { backgroundColor: colors.primary }]}>
          <Watermark size={calcSize(170, 'w')} />
          <Icon name="image" size={calcSize(44, 'w')} color={colors.accent} />
        </View>
      )}
      <View className="p-[16pxw] gap-[6pxh]">
        <Txt variant="h2" numberOfLines={2}>{p.titulo}</Txt>
        <View className="flex-row flex-wrap items-center gap-x-[12pxw] gap-y-[2pxh]">
          {p.publicado_em && (
            <View className="flex-row items-center gap-[5pxw]">
              <Icon name="calendar" size={calcSize(15, 'w')} color={colors.muted} />
              <Txt variant="small">{formatDay(p.publicado_em)}</Txt>
            </View>
          )}
          {p.total_fotos > 0 && (
            <View className="flex-row items-center gap-[5pxw]">
              <Icon name="image" size={calcSize(15, 'w')} color={colors.muted} />
              <Txt variant="small">{p.total_fotos} {p.total_fotos === 1 ? 'foto' : 'fotos'}</Txt>
            </View>
          )}
        </View>
        <Txt variant="muted" numberOfLines={2}>{p.descricao}</Txt>
        <View className="flex-row items-center gap-[5pxw] mt-[4pxh]">
          <Txt className="text-primary" variant="label">Ler mais</Txt>
          <Icon name="chevronRight" size={calcSize(17, 'w')} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}
