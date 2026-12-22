import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import { colors, IGREJA, TONES } from '@/constants/theme';
import { formatDay } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import useAppInfo from '@/zustand/app-info';
import { showInfo } from '@/zustand/dialog';
import { type PedidoMembresia, useMembresia } from '@/zustand/membresia';
import React, { useEffect, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import Avatar from './Avatar';
import Button from './Button';
import { IconTile } from './Card';
import { Alert } from './Feedback';
import Sheet from './Sheet';
import Txt from './Txt';

/** Pergunta ao entrar na app, enquanto houver uma Prova de Membresia por responder. */
export default function MembresiaPrompt() {
  const { user } = useAppInfo();
  const { pedido, check, limpar } = useMembresia();
  const id = user?.deve_trocar_senha ? undefined : user?.id;

  useEffect(() => {
    limpar();
    if (!id) return;
    void check();
    const state = AppState.addEventListener('change', (s) => s === 'active' && void check());
    return () => state.remove();
  }, [id, check, limpar]);

  return pedido ? <Pedido pedido={pedido} /> : null;
}

function Pedido({ pedido }: { pedido: PedidoMembresia }) {
  const { adiar, limpar } = useMembresia();
  const { user, refreshUser } = useAppInfo();
  const [respostas, setRespostas] = useState<Record<number, boolean>>({});
  const [eu, setEu] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { tutelados } = pedido;
  const faltam = (!pedido.confirmada && eu === undefined) || tutelados.some((t) => respostas[t.id] === undefined);
  const apagar = tutelados.filter((t) => respostas[t.id] === false && !t.outros).length;

  const submit = async () => {
    setBusy(true);
    setError('');
    const r = await api.post('/api/membresia/confirmar', { continua: pedido.confirmada ? undefined : eu, tutelados: tutelados.map((t) => ({ id: t.id, continua: respostas[t.id] })) });
    setBusy(false);
    if (!r.ok) return setError(errorMessage(r.error));
    limpar();
    void refreshUser();
    if (!pedido.confirmada && eu === false) void showInfo('Resposta registada', 'A sua membresia fica por confirmar e a administração vai vê-lo. A sua conta continua a funcionar normalmente.');
    else void showInfo('Membresia confirmada', 'Obrigado por confirmar. Que Deus o(a) abençoe!');
  };

  return (
    <Sheet
      title="Prova de Membresia"
      onClose={adiar}
      footer={
        <>
          <Alert>{error}</Alert>
          <Button
            title={apagar ? `Confirmar e apagar ${apagar === 1 ? '1 tutelado' : `${apagar} tutelados`}` : 'Confirmar membresia'}
            variant={apagar ? 'danger' : 'primary'}
            disabled={faltam}
            loading={busy}
            onPress={() => void submit()}
          />
          <Button title="Agora não" variant="ghost" onPress={adiar} />
        </>
      }
    >
      <View className="flex-row items-center gap-[14pxw] pb-[4pxh]">
        <IconTile icon="check" tone="success" size={calcSize(52, 'w')} />
        <Txt className="flex-1">
          {pedido.confirmada
            ? 'A sua membresia já está confirmada. Falta responder pelos seus tutelados.'
            : <>Olá, {user?.nome.split(' ')[0]}. Continua a fazer parte do <Txt variant="strong">{IGREJA}</Txt>?</>}
        </Txt>
      </View>
      {!pedido.confirmada && (
        <View className="rounded-[18pxw] border border-field p-[14pxw] gap-[12pxh]">
          <View className="flex-row items-center gap-[12pxw]">
            <Avatar name={user?.nome ?? ''} photo={user?.foto} size={calcSize(44, 'w')} />
            <View className="flex-1">
              <Txt variant="strong">{user?.nome}</Txt>
              <Txt variant="small">Eu</Txt>
            </View>
          </View>
          <View accessibilityRole="radiogroup" className="flex-row gap-[10pxw]">
            <Opcao label="Sim" nome={user?.nome ?? 'Eu'} checked={eu === true} onPress={() => setEu(true)} />
            <Opcao label="Não" nome={user?.nome ?? 'Eu'} danger checked={eu === false} onPress={() => setEu(false)} />
          </View>
          {eu === false && <Txt variant="small" style={{ color: TONES.warning.text }}>A sua membresia fica por confirmar e a administração vai vê-lo. A sua conta não é apagada.</Txt>}
        </View>
      )}
      {tutelados.length > 0 && <Txt variant="strong" className="pt-[6pxh]">{tutelados.length === 1 ? 'O seu tutelado continua na igreja?' : 'Os seus tutelados continuam na igreja?'}</Txt>}
      {tutelados.map((t) => (
        <View key={t.id} className="rounded-[18pxw] border border-field p-[14pxw] gap-[12pxh]">
          <View className="flex-row items-center gap-[12pxw]">
            <Avatar name={t.nome} photo={t.foto} size={calcSize(44, 'w')} />
            <Txt className="flex-1" variant="strong">{t.nome}</Txt>
          </View>
          <View accessibilityRole="radiogroup" className="flex-row gap-[10pxw]">
            <Opcao label="Sim" nome={t.nome} checked={respostas[t.id] === true} onPress={() => setRespostas({ ...respostas, [t.id]: true })} />
            <Opcao label="Não" nome={t.nome} danger checked={respostas[t.id] === false} onPress={() => setRespostas({ ...respostas, [t.id]: false })} />
          </View>
          {respostas[t.id] === false && (
            <Txt variant="small" style={{ color: TONES[t.outros ? 'warning' : 'danger'].text }}>
              {t.outros ? 'Deixa de ser seu tutelado. O outro responsável responde por ele(a).' : 'Os dados são apagados e sai dos próximos eventos. Não pode ser desfeito.'}
            </Txt>
          )}
        </View>
      ))}
      {pedido.prazo && <Txt variant="small">Pode responder até {formatDay(pedido.prazo)}. A sua conta continua a funcionar normalmente.</Txt>}
    </Sheet>
  );
}

const Opcao = ({ label, nome, checked, danger, onPress }: { label: string; nome: string; checked: boolean; danger?: boolean; onPress: () => void }) => {
  const color = danger ? colors.danger : colors.primary;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      accessibilityLabel={`${label}: ${nome}`}
      onPress={onPress}
      style={{ flex: 1, minHeight: calcSize(44, 'h'), alignItems: 'center', justifyContent: 'center', borderRadius: calcSize(13, 'w'), borderWidth: 1, borderColor: checked ? color : colors.field, backgroundColor: checked ? color : colors.white }}
    >
      <Txt variant="strong" style={{ color: checked ? colors.white : colors.ink }}>{label}</Txt>
    </Pressable>
  );
};
