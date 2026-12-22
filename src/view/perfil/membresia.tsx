import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { Alert, Empty, Loading } from '@/components/Feedback';
import { CheckRow, TextBox, Wrapper } from '@/components/Field';
import Screen from '@/components/Screen';
import Sheet from '@/components/Sheet';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import useAppInfo from '@/zustand/app-info';
import { showInfo } from '@/zustand/dialog';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

const MIN = 3;

interface Membro {
  id: number;
  nome: string;
  foto: string | null;
  filial: string | null;
  tem_conta: boolean;
  membresia: boolean;
  tutelados: { id: number; nome: string }[];
}

/** Servos e administradores confirmam a membresia de quem não usa a app. */
export default function ConfirmarMembresia() {
  const admin = useAppInfo((s) => s.user?.papel === 'ADMIN');
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState<Membro | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const active = q.length >= MIN;
  const { data, loading, errorText } = useAsync(
    () => (active ? api.get<Membro[]>('/api/membresia/pesquisa', { q }) : Promise.resolve({ ok: true as const, data: [] as Membro[] })),
    [q]
  );
  const ready = active && q === text.trim() && !loading;

  return (
    <Screen area="servico" title="Confirmar membresia">
      <Txt variant="muted">Confirme quem continua no ministério e não usa a app.</Txt>
      <Wrapper label="Nome do membro" hint={`Escreva pelo menos ${MIN} letras. ${admin ? 'Só aparece quem ainda não confirmou.' : 'Só aparece quem ainda não confirmou e não tem conta: os outros confirmam na app.'}`}>
        <TextBox icon="search" accessibilityLabel="Nome do membro" value={text} onChangeText={setText} autoCorrect={false} placeholder="Pesquisar pelo nome" />
      </Wrapper>
      <Alert>{errorText}</Alert>
      {active && !ready && <Loading />}
      {ready && !errorText && !data?.length && <Empty icon="search" title="Ninguém por confirmar com este nome." />}
      {ready &&
        data?.map((m) => (
          <Card key={m.id} onPress={() => setChosen(m)} label={`Confirmar ${m.nome}`}>
            <View className="flex-row items-center gap-[12pxw]">
              <Avatar name={m.nome} photo={m.foto} />
              <View className="flex-1">
                <Txt variant="strong">{m.nome}</Txt>
                <Txt variant="small">{[m.filial, m.tutelados.length ? `${m.tutelados.length} ${m.tutelados.length === 1 ? 'tutelado' : 'tutelados'} por confirmar` : ''].filter(Boolean).join(' · ')}</Txt>
              </View>
            </View>
          </Card>
        ))}
      {chosen && (
        <Confirmar
          membro={chosen}
          onClose={() => setChosen(null)}
          onDone={() => {
            void showInfo('Membresia confirmada', `${chosen.nome} continua no ministério.`);
            setChosen(null);
            setText('');
          }}
        />
      )}
    </Screen>
  );
}

function Confirmar({ membro, onClose, onDone }: { membro: Membro; onClose: () => void; onDone: () => void }) {
  const [ids, setIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true);
    const r = await api.post(`/api/membresia/${membro.id}/confirmar`, { tutelados: ids });
    setBusy(false);
    if (r.ok) onDone();
    else setError(errorMessage(r.error));
  };
  return (
    <Sheet title={membro.nome} onClose={onClose} footer={<Button title="Confirmar membresia" loading={busy} disabled={membro.membresia && !ids.length} onPress={() => void submit()} />}>
      <Alert>{error}</Alert>
      <Txt variant="muted">{membro.membresia ? 'Já está confirmado(a). Faltam os tutelados.' : 'Confirma que esta pessoa continua no ministério?'}</Txt>
      {membro.tutelados.length > 0 && <Txt variant="strong">Marque os tutelados que também continuam</Txt>}
      {membro.tutelados.map((t) => (
        <CheckRow key={t.id} label={t.nome} checked={ids.includes(t.id)} onPress={() => setIds(ids.includes(t.id) ? ids.filter((x) => x !== t.id) : [...ids, t.id])} />
      ))}
      {membro.tutelados.length > 0 && <Txt variant="small">Os que não marcar ficam por confirmar. Nada é apagado.</Txt>}
    </Sheet>
  );
}
