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
import type { ScreenProps } from '@/types/navigation';
import { showInfo } from '@/zustand/dialog';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

const MIN = 3;

interface Membro {
  id: number;
  nome: string;
  filial: string | null;
  tutelados: { id: number; nome: string }[] | null;
}

/** Servos e administradores inscrevem quem não usa a app. */
export default function InscreverMembro({ route }: ScreenProps<'InscreverMembro'>) {
  const { id, titulo, permiteTutelados } = route.params;
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState<Membro | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const active = q.length >= MIN;
  const { data, loading, errorText } = useAsync(
    () => (active ? api.get<Membro[]>('/api/membros/sem-conta', { q }) : Promise.resolve({ ok: true as const, data: [] as Membro[] })),
    [q]
  );
  const ready = active && q === text.trim() && !loading;

  return (
    <Screen area="eventos" title="Inscrever membro">
      <Txt variant="muted">Evento: <Txt variant="strong">{titulo}</Txt></Txt>
      <Wrapper label="Nome do membro" hint={`Escreva pelo menos ${MIN} letras. Só aparecem membros sem conta: os outros inscrevem-se na app.`}>
        <TextBox accessibilityLabel="Nome do membro" value={text} onChangeText={setText} autoCorrect={false} placeholder="Pesquisar pelo nome" />
      </Wrapper>
      <Alert>{errorText}</Alert>
      {active && !ready && <Loading />}
      {ready && !errorText && !data?.length && <Empty icon="search" title="Nenhum membro sem conta com este nome." />}
      {ready &&
        data?.map((m) => (
          <Card key={m.id} onPress={() => setChosen(m)} label={`Inscrever ${m.nome}`}>
            <View className="flex-row items-center gap-[12pxw]">
              <Avatar name={m.nome} />
              <View className="flex-1">
                <Txt variant="strong">{m.nome}</Txt>
                <Txt variant="small">{m.filial}</Txt>
              </View>
            </View>
          </Card>
        ))}
      {chosen && (
        <Confirmar
          membro={chosen}
          tutelados={permiteTutelados ? chosen.tutelados ?? [] : []}
          eventoId={id}
          onClose={() => setChosen(null)}
          onDone={() => {
            void showInfo('Inscrição feita', `${chosen.nome} fica inscrito(a) neste evento.`);
            setChosen(null);
            setText('');
          }}
        />
      )}
    </Screen>
  );
}

function Confirmar({ membro, tutelados, eventoId, onClose, onDone }: { membro: Membro; tutelados: { id: number; nome: string }[]; eventoId: number; onClose: () => void; onDone: () => void }) {
  const [ids, setIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true);
    const r = await api.post(`/api/eventos/${eventoId}/inscrever`, { pessoa_id: membro.id, tutelados: ids });
    setBusy(false);
    if (r.ok) onDone();
    else setError(errorMessage(r.error));
  };
  return (
    <Sheet title={`Inscrever ${membro.nome}?`} onClose={onClose} footer={<Button title="Inscrever" loading={busy} onPress={() => void submit()} />}>
      <Alert>{error}</Alert>
      {tutelados.length > 0 && <Txt variant="muted">Marque os tutelados que também vão.</Txt>}
      {tutelados.map((t) => (
        <CheckRow key={t.id} label={t.nome} checked={ids.includes(t.id)} onPress={() => setIds(ids.includes(t.id) ? ids.filter((x) => x !== t.id) : [...ids, t.id])} />
      ))}
      {!tutelados.length && <Txt variant="muted">{membro.filial}</Txt>}
    </Sheet>
  );
}
