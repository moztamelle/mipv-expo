import api from '@/api';
import Avatar from '@/components/Avatar';
import Card from '@/components/Card';
import { Badge, Empty } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import { usePaged } from '@/hooks/use-paged';
import type { EventoDetalhe, Inscrito } from '@/model/evento';
import type { ScreenProps } from '@/types/navigation';
import { formatDateTime } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import { openLink } from '@/utils/open-link';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

/** Quem vai e quem tem interesse: para os administradores e os responsáveis do evento. */
export default function Inscritos({ route }: ScreenProps<'Inscritos'>) {
  const { id } = route.params;
  const [estado, setEstado] = useState<'PARTICIPA' | 'INTERESSADO'>('PARTICIPA');
  const { data: e, reload } = useAsync(() => api.get<EventoDetalhe>(`/api/eventos/${id}`), [id]);
  const paged = usePaged<Inscrito>(`/api/eventos/${id}/inscritos`, { estado }, 'inscritos');
  const list = { ...paged, reload: () => Promise.all([paged.reload(), reload()]).then(() => undefined) };
  return (
    <Screen area="eventos" title="Quem vai" subtitle={e ? e.titulo : undefined} plain>
      <PagedList
        list={list}
        header={
          <View className="gap-[12pxh]">
            <Segments value={estado} onChange={setEstado} items={[{ value: 'PARTICIPA', label: 'Participam' }, { value: 'INTERESSADO', label: 'Com interesse' }]} />
            {e && (
              <Txt variant="muted">
                {formatDateTime(e.inicio)}{'\n'}
                {estado === 'PARTICIPA'
                  ? `${e.ocupadas} ${e.ocupadas === 1 ? 'pessoa' : 'pessoas'}, com os tutelados${e.vagas === null ? '' : ` · ${e.vagas} ${e.vagas === 1 ? 'vaga' : 'vagas'}`}`
                  : `${e.interessados} ${e.interessados === 1 ? 'pessoa' : 'pessoas'}. O interesse não ocupa vaga.`}
              </Txt>
            )}
          </View>
        }
        render={(i) => <InscritoCard inscrito={i} />}
        empty={<Empty icon="users" title={estado === 'PARTICIPA' ? 'Ainda não há inscritos.' : 'Ninguém marcou interesse.'} />}
      />
    </Screen>
  );
}

function InscritoCard({ inscrito: i }: { inscrito: Inscrito }) {
  const nome = i.nome ?? (i.titular_participa ? 'Pessoa eliminada' : 'Responsável eliminado: só vão os tutelados');
  return (
    <Card className="gap-[12pxh]">
      <View className="flex-row items-center gap-[12pxw]">
        <Avatar name={i.nome ?? '?'} photo={i.foto} />
        <View className="flex-1 gap-[2pxh]">
          <Txt variant="strong">{nome}</Txt>
          <Txt variant="small">{[i.filial, i.telemovel].filter(Boolean).join(' · ') || 'Sem contacto'}</Txt>
          {i.pessoa_id && i.inscrito_por_outro && i.inscrito_por_nome && <Txt variant="small">Inscrito por {i.inscrito_por_nome}</Txt>}
        </View>
        {i.telemovel && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Ligar a ${nome}`} onPress={() => void openLink(`tel:${i.telemovel}`)} className="h-[44pxw] w-[44pxw] items-center justify-center rounded-full bg-primary-soft">
            <Icon name="phone" size={calcSize(20, 'w')} />
          </Pressable>
        )}
      </View>
      {i.tutelados.length > 0 && (
        <View className="border-t border-border pt-[12pxh] gap-[8pxh]">
          <Badge tone="violet">{i.tutelados.length === 1 ? 'Com 1 tutelado' : `Com ${i.tutelados.length} tutelados`}</Badge>
          {i.tutelados.map((t, n) => (
            <View key={t.id ?? `eliminado-${n}`}>
              <Txt variant="label">{t.nome ?? 'Tutelado eliminado'}{t.idade != null ? `, ${t.idade} ${t.idade === 1 ? 'ano' : 'anos'}` : ''}</Txt>
              {t.observacoes && <Txt variant="small">{t.observacoes}</Txt>}
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}
