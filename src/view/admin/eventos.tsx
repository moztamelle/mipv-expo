import Button from '@/components/Button';
import EventoCard from '@/components/EventoCard';
import { Empty } from '@/components/Feedback';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import type { Evento } from '@/model/evento';
import type { ScreenProps } from '@/types/navigation';
import React, { useState } from 'react';

type Estado = 'TODOS' | 'PUBLICADO' | 'RASCUNHO';

/** Todos os eventos, também os rascunhos e os cancelados. Tocar num abre o evento, onde se edita. */
export default function GerirEventos({ navigation }: ScreenProps<'GerirEventos'>) {
  const [estado, setEstado] = useState<Estado>('TODOS');
  const list = usePaged<Evento>('/api/eventos', { estado });
  useRefreshOnFocus(list.reload);
  return (
    <Screen area="eventos" title="Gerir eventos" plain footer={<Button title="Criar evento" icon="plus" onPress={() => navigation.navigate('EventoForm')} />}>
      <PagedList
        list={list}
        header={<Segments value={estado} onChange={setEstado} items={[{ value: 'TODOS', label: 'Todos' }, { value: 'PUBLICADO', label: 'Publicados' }, { value: 'RASCUNHO', label: 'Rascunhos' }]} />}
        render={(e) => <EventoCard evento={e} />}
        empty={<Empty icon="calendar" title={estado === 'RASCUNHO' ? 'Sem rascunhos.' : 'Ainda não há eventos.'} />}
      />
    </Screen>
  );
}
