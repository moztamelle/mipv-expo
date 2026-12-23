import Bell from '@/components/Bell';
import EventoCard from '@/components/EventoCard';
import { Empty } from '@/components/Feedback';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import type { Evento } from '@/model/evento';
import useAppInfo from '@/zustand/app-info';
import Button from '@/components/Button';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';

/** Os eventos só se vêem com sessão: sem ela, convida a entrar ou criar conta. */
export default function Eventos() {
  const user = useAppInfo((s) => s.user);
  return user ? <ListaEventos /> : <SemSessao />;
}

function SemSessao() {
  const navigation = useNavigation();
  return (
    <Screen area="eventos" title="Eventos" subtitle="Encontros e cultos da igreja" root>
      <Empty
        icon="calendar"
        title="Entre para ver os eventos"
        text="A agenda da igreja é só para quem tem conta. Entre ou crie a sua conta para ver os eventos e participar."
        action={
          <View className="w-full gap-[10pxh] mt-[6pxh]">
            <Button title="Entrar" onPress={() => navigation.navigate('Login')} />
            <Button title="Criar conta" variant="light" onPress={() => navigation.navigate('Registo')} />
          </View>
        }
      />
    </Screen>
  );
}

function ListaEventos() {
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
