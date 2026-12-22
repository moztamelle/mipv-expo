import api from '@/api';
import { fileUrl } from '@/api/setup';
import { Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PagedList from '@/components/PagedList';
import PostagemCard from '@/components/PostagemCard';
import Poster from '@/components/Poster';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { colors } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { usePaged } from '@/hooks/use-paged';
import type { FotoPostagem, Postagem } from '@/model/postagem';
import type { ScreenProps } from '@/types/navigation';
import { formatDay } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function Postagens() {
  const list = usePaged<Postagem>('/api/postagens');
  return (
    <Screen area="postagens" title="Postagens" plain>
      <PagedList list={list} render={(p) => <PostagemCard postagem={p} />} empty={<Empty icon="image" title="Ainda não há postagens." />} />
    </Screen>
  );
}

export function PostagemDetalhe({ route }: ScreenProps<'Postagem'>) {
  const { data: p, loading, errorText, reload } = useAsync(() => api.get<Postagem>(`/api/postagens/${route.params.id}`), [route.params.id]);
  const [aberta, setAberta] = useState<number | null>(null);
  if (!p) return <Screen area="postagens" title="Postagem">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  const fotos = p.fotos ?? [];
  return (
    <Screen area="postagens" cover={<Poster imagem={p.capa}><Icon name="image" size={calcSize(64, 'w')} color={colors.accent} /></Poster>}>
      <Txt variant="title">{p.titulo}</Txt>
      {p.publicado_em && <Txt variant="muted">{formatDay(p.publicado_em)}</Txt>}
      <Txt selectable>{p.descricao}</Txt>
      {fotos.length > 0 && (
        <View className="gap-[16pxh] mt-[8pxh]">
          <Txt variant="h2" accessibilityRole="header">Fotografias</Txt>
          {fotos.map((f, i) => (
            <View key={f.id} className="gap-[6pxh]">
              <Pressable onPress={() => setAberta(i)} accessibilityRole="imagebutton" accessibilityLabel={f.descricao ? `Ver a foto: ${f.descricao}` : `Ver a foto ${i + 1}`}>
                <Image source={fileUrl(f.imagem)} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: calcSize(14, 'w') }} contentFit="cover" />
              </Pressable>
              {f.descricao && <Txt variant="small" selectable>{f.descricao}</Txt>}
            </View>
          ))}
        </View>
      )}
      {aberta !== null && <Visualizador fotos={fotos} inicial={aberta} onClose={() => setAberta(null)} />}
    </Screen>
  );
}

/** As fotos em ecrã inteiro: desliza para o lado para ver as outras. */
function Visualizador({ fotos, inicial, onClose }: { fotos: FotoPostagem[]; inicial: number; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [atual, setAtual] = useState(inicial);
  return (
    <Modal animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1" style={{ backgroundColor: '#0c0e22' }}>
        <FlatList
          data={fotos}
          horizontal
          pagingEnabled
          initialScrollIndex={inicial}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(f) => String(f.id)}
          onMomentumScrollEnd={(e) => setAtual(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <View style={{ width, height }} className="justify-center">
              <Image source={fileUrl(item.imagem)} style={{ width, height: height * 0.72 }} contentFit="contain" accessibilityLabel={item.descricao ?? 'Foto'} />
            </View>
          )}
        />
        <View className="absolute left-0 right-0 px-[20pxw] gap-[4pxh] items-center" style={{ bottom: bottom + calcSize(24, 'h') }}>
          {fotos[atual]?.descricao && <Txt className="text-white text-center">{fotos[atual].descricao}</Txt>}
          <Txt variant="small" className="text-white opacity-70">{atual + 1} / {fotos.length}</Txt>
        </View>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={12}
          className="absolute right-[16pxw] w-[44pxw] h-[44pxw] rounded-full items-center justify-center" style={{ top: top + calcSize(12, 'h'), backgroundColor: 'rgba(255,255,255,0.15)' }}>
          <Icon name="x" size={calcSize(22, 'w')} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}
