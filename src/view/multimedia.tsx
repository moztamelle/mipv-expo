import { calcSize } from '@/utils/normalize';
import api from '@/api';
import AudioPlayer from '@/components/AudioPlayer';
import Bell from '@/components/Bell';
import Button from '@/components/Button';
import Card, { Fact } from '@/components/Card';
import ConteudoCard, { Capa, CAPA } from '@/components/ConteudoCard';
import { Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import { TextBox } from '@/components/Field';
import PagedList from '@/components/PagedList';
import Player from '@/components/Player';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import type { Multimedia } from '@/model/multimedia';
import type { ScreenProps } from '@/types/navigation';
import { formatDay } from '@/utils/format';
import { openLink } from '@/utils/open-link';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

export function MultimediaLista() {
  const [tipo, setTipo] = useState<'' | 'VIDEO' | 'AUDIO'>('');
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text]);
  const list = usePaged<Multimedia>('/api/multimedia', { tipo, q });
  useRefreshOnFocus(list.reload);
  return (
    <Screen area="multimedia" title="Multimédia" root plain right={<Bell />}
      below={<TextBox accessibilityLabel="Pesquisar" value={text} onChangeText={setText} placeholder="Título, pregador, passagem ou tema" autoCorrect={false} returnKeyType="search" />}
    >
      <PagedList
        list={list}
        header={<Segments value={tipo} onChange={setTipo} items={[{ value: '', label: 'Tudo' }, { value: 'VIDEO', label: 'Vídeos' }, { value: 'AUDIO', label: 'Áudios' }]} />}
        render={(m) => <ConteudoCard item={m} />}
        empty={q || tipo ? <Empty icon="search" title="Nada encontrado." text="Experimente outras palavras." /> : <Empty icon="play" title="Ainda não há áudios nem vídeos." />}
      />
    </Screen>
  );
}

/** Altura do leitor de cada serviço. */
const altura = (m: Multimedia) => (m.provider === 'SPOTIFY' ? 232 : m.provider === 'SOUNDCLOUD' ? 166 : calcSize(220, 'w'));

export function Conteudo({ route }: ScreenProps<'Conteudo'>) {
  const { data: m, loading, errorText, reload } = useAsync(() => api.get<Multimedia>(`/api/multimedia/${route.params.id}`), [route.params.id]);
  if (!m) return <Screen area="multimedia" title="Multimédia">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  const sobre = (
    <>
      <Card className="gap-[12pxh]">
        {m.pregador && <Fact icon="user">{m.pregador}</Fact>}
        <Fact icon="calendar">{m.tipo_culto} · {formatDay(m.data_culto)}</Fact>
        <Fact icon="pin">{m.filial}</Fact>
        {m.serie && <Fact icon="grid">Série: {m.serie}</Fact>}
        {m.passagem && <Fact icon="bulb">{m.passagem}</Fact>}
        {(m.duracao || m.idioma) && <Fact icon="clock">{[m.duracao, m.idioma].filter(Boolean).join(' · ')}</Fact>}
      </Card>
      {m.descricao && <Txt selectable>{m.descricao}</Txt>}
      {m.etiquetas.length > 0 && <View className="flex-row flex-wrap gap-[8pxw]">{m.etiquetas.map((t) => <Badge key={t} tone="primary">{t}</Badge>)}</View>}
    </>
  );
  if (m.audio_url) return <AudioPlayer item={m}>{sobre}</AudioPlayer>;
  return (
    <Screen area="multimedia" title={m.tipo === 'AUDIO' ? 'Áudio' : 'Vídeo'}>
      <View className="rounded-[16pxw] overflow-hidden">
        {m.embed_url ? <Player url={m.embed_url} height={altura(m)} /> : <Capa className="w-full" style={CAPA} item={m} />}
      </View>
      <Txt variant="title">{m.titulo}</Txt>
      {/* Só quando o serviço não tem leitor: sem este botão, não havia forma de o ver */}
      {!m.embed_url && <Button title={m.tipo === 'AUDIO' ? 'Ouvir' : 'Ver'} icon="play" onPress={() => void openLink(m.url ?? m.link)} />}
      {sobre}
    </Screen>
  );
}
