import Bell from '@/components/Bell';
import EventoCard from '@/components/EventoCard';
import { Empty } from '@/components/Feedback';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import type { Evento } from '@/model/evento';
import React, { useState } from 'react';

export default function Eventos() {
  const [periodo, setPeriodo] = useState<'proximos' | 'passados'>('proximos');
  const list = usePaged<Evento>('/api/eventos', { periodo });
  useRefreshOnFocus(list.reload);
  return (
    <Screen area="eventos" title="Eventos" subtitle="Encontros e cultos da igreja" root plain right={<Bell />}>
      <PagedList
        list={list}
        header={<Segments value={periodo} onChange={setPeriodo} items={[{ value: 'proximos', label: 'Próximos' }, { value: 'passados', label: 'Passados' }]} />}
        render={(e) => <EventoCard evento={e} />}
        empty={<Empty icon="calendar" title={periodo === 'proximos' ? 'Sem eventos marcados.' : 'Ainda não há eventos passados.'} />}
      />
    </Screen>
  );
}
