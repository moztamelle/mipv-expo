import api from '@/api';
import AnuncioCard from '@/components/AnuncioCard';
import Button from '@/components/Button';
import Card, { Fact } from '@/components/Card';
import { Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PagedList from '@/components/PagedList';
import Poster from '@/components/Poster';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { colors } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { usePaged } from '@/hooks/use-paged';
import type { Anuncio } from '@/model/anuncio';
import type { ScreenProps } from '@/types/navigation';
import { formatPeriod } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import { openLink } from '@/utils/open-link';
import React from 'react';

export function Anuncios() {
  const list = usePaged<Anuncio>('/api/anuncios');
  return (
    <Screen area="anuncios" title="Anúncios" plain>
      <PagedList list={list} render={(a) => <AnuncioCard anuncio={a} />} empty={<Empty icon="megaphone" title="Sem anúncios neste momento." />} />
    </Screen>
  );
}

/** Só informativo: não há nada para participar. */
export function AnuncioDetalhe({ route }: ScreenProps<'Anuncio'>) {
  const { data: a, loading, errorText, reload } = useAsync(() => api.get<Anuncio>(`/api/anuncios/${route.params.id}`), [route.params.id]);
  if (!a) return <Screen area="anuncios" title="Anúncio">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  return (
    <Screen area="anuncios" cover={<Poster imagem={a.imagem}><Icon name="megaphone" size={calcSize(64, 'w')} color={colors.accent} /></Poster>}>
      <Txt variant="title">{a.titulo}</Txt>
      <Card className="gap-[12pxh]">
        {a.inicio && <Fact icon="calendar">{formatPeriod(a.inicio)}</Fact>}
        {(a.local || a.filial) && <Fact icon="pin">{[a.local, a.filial].filter(Boolean).join(' · ')}</Fact>}
        <Fact icon="grid">{a.departamento}</Fact>
      </Card>
      <Txt selectable>{a.descricao}</Txt>
      {a.link_online && <Button title="Abrir link" icon="link" variant="light" onPress={() => void openLink(a.link_online!)} />}
    </Screen>
  );
}
