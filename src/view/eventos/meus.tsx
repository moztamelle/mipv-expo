import api from '@/api';
import EventoCard from '@/components/EventoCard';
import { Empty, ErrorState, Loading } from '@/components/Feedback';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import { useAsync } from '@/hooks/use-async';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import { estadoInscricao, type MeuEvento } from '@/model/evento';
import useAppInfo from '@/zustand/app-info';
import React, { useState } from 'react';

export default function MeusEventos() {
  const [periodo, setPeriodo] = useState<'proximos' | 'passados' | 'responsavel'>('proximos');
  const { data, setData, errorText, loading, reload } = useAsync(() => (periodo === 'responsavel' ? api.get<MeuEvento[]>('/api/eventos/responsavel') : api.get<MeuEvento[]>('/api/eventos/meus', { periodo })), [periodo]);
  const servo = useAppInfo((s) => s.user?.e_servo);
  useRefreshOnFocus(reload);
  return (
    <Screen area="eventos" title="Os meus eventos" onRefresh={() => void reload()} refreshing={loading && !!data}>
      <Segments
        value={periodo}
        onChange={(p) => {
          setData(null);
          setPeriodo(p);
        }}
        items={[{ value: 'proximos', label: 'Próximos' }, { value: 'passados', label: 'Passados' }, ...(servo ? [{ value: 'responsavel' as const, label: 'Responsável' }] : [])]}
      />
      {!data ? (
        loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />
      ) : data.length ? (
        data.map((e) => (
          <EventoCard key={e.id} evento={e} inscricao={estadoInscricao(e.minha_inscricao_estado, e.titular_participa)} extra={periodo === 'responsavel' ? `${e.ocupadas} ${e.ocupadas === 1 ? 'participa' : 'participam'} · ${e.interessados} com interesse` : e.tutelados?.length ? `Com ${e.tutelados.map((t) => t.nome).join(', ')}` : undefined} />
        ))
      ) : (
        <Empty icon="calendar" title={periodo === 'responsavel' ? 'Não é responsável por nenhum evento.' : periodo === 'proximos' ? 'Não está inscrito em nenhum evento.' : 'Sem eventos passados.'} />
      )}
    </Screen>
  );
}
