import api from '@/api';
import { nomeComTipo, nomeTipo, porTipo } from '@/model/church';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import Card, { Section } from '@/components/Card';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import { CheckRow } from '@/components/Field';
import Screen from '@/components/Screen';
import Sheet from '@/components/Sheet';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import { useDepartamentos } from '@/hooks/use-reference';
import { type Servico, SERVICO_ESTADO } from '@/model/user';
import { formatDay } from '@/utils/format';
import useAppInfo from '@/zustand/app-info';
import { confirmAction, showInfo } from '@/zustand/dialog';
import React, { useState } from 'react';

/** "Sirvo na casa do Senhor": pedidos que um administrador valida. */
export default function ServicoView() {
  const refreshUser = useAppInfo((s) => s.refreshUser);
  const { data, loading, errorText, reload } = useAsync(() => api.get<Servico[]>('/api/servicos/meus'), []);
  const [open, setOpen] = useState(false);
  const done = () => {
    void reload();
    void refreshUser();
  };
  const abertos = data?.filter((s) => s.estado === 'PENDENTE' || s.estado === 'VALIDADO') ?? [];
  const historico = data?.filter((s) => !abertos.includes(s)) ?? [];

  const sair = async (s: Servico) => {
    const pendente = s.estado === 'PENDENTE';
    const ok = await confirmAction({
      title: pendente ? 'Retirar o pedido?' : `Deixar de servir em ${s.departamento}?`,
      message: pendente ? undefined : 'Para voltar a servir, tem de fazer um novo pedido.',
      confirmLabel: pendente ? 'Retirar pedido' : 'Deixar de servir',
      danger: true,
    });
    if (!ok) return;
    const r = await api.delete(`/api/servicos/${s.id}`);
    if (!r.ok) void showInfo('Não foi possível concluir', errorMessage(r.error));
    done();
  };

  return (
    <Screen area="servico" title="Serviço na igreja" onRefresh={done} refreshing={loading && !!data} footer={<Button title="Indicar onde sirvo" icon="plus" onPress={() => setOpen(true)} />}>
      <Txt variant="muted">Diga em que departamentos, ministérios ou órgãos serve na casa do Senhor. Pode escolher vários. A igreja confirma cada pedido.</Txt>
      {!data && (loading ? <Loading /> : <ErrorState message={errorText} onRetry={done} />)}
      {data && !abertos.length && <Card><Empty icon="heart" title="Ainda não indicou onde serve." /></Card>}
      {abertos.map((s) => (
        <Card className="gap-[10pxh]" key={s.id}>
          <Txt variant="strong">{s.departamento}</Txt>
          <Txt variant="small">{nomeTipo(s.departamento_tipo)}</Txt>
          <Badge tone={SERVICO_ESTADO[s.estado].tone}>{SERVICO_ESTADO[s.estado].label}</Badge>
          <Txt variant="small">{s.estado === 'PENDENTE' ? `Pedido em ${formatDay(s.pedido_em)}` : `Desde ${formatDay(s.decidido_em ?? s.pedido_em)}`}</Txt>
          <Button compact title={s.estado === 'PENDENTE' ? 'Retirar pedido' : 'Deixar de servir'} variant="dangerGhost" onPress={() => void sair(s)} />
        </Card>
      ))}
      {historico.length > 0 && (
        <Section title="Histórico">
          {historico.map((s) => (
            <Card className="gap-[8pxh]" key={s.id}>
              <Txt variant="strong">{nomeComTipo({ nome: s.departamento, tipo: s.departamento_tipo })}</Txt>
              <Badge tone={SERVICO_ESTADO[s.estado].tone}>{SERVICO_ESTADO[s.estado].label}</Badge>
              {s.nota && <Txt variant="muted">{s.nota}</Txt>}
              <Txt variant="small">{formatDay(s.decidido_em ?? s.pedido_em)}</Txt>
            </Card>
          ))}
        </Section>
      )}
      {open && (
        <Escolher
          ocupados={abertos.map((s) => s.departamento_id)}
          onClose={() => setOpen(false)}
          onDone={() => {
            setOpen(false);
            void showInfo('Pedido enviado', 'Recebe um aviso quando a igreja o confirmar.');
            done();
          }}
        />
      )}
    </Screen>
  );
}

function Escolher({ ocupados, onClose, onDone }: { ocupados: number[]; onClose: () => void; onDone: () => void }) {
  const { data, loading, errorText, reload } = useDepartamentos();
  const [ids, setIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const livres = data?.filter((d) => d.estado === 'ATIVO' && !ocupados.includes(d.id)) ?? [];
  const submit = async () => {
    setBusy(true);
    const r = await api.post('/api/servicos', { departamento_ids: ids });
    setBusy(false);
    if (r.ok) onDone();
    else setError(errorMessage(r.error));
  };
  return (
    <Sheet title="Onde serve?" onClose={onClose} footer={<Button title="Enviar pedido" loading={busy} disabled={!ids.length} onPress={() => void submit()} />}>
      <Alert>{error}</Alert>
      {!data && (loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />)}
      {data && !livres.length && <Empty icon="grid" title="Não há mais onde escolher." />}
      {porTipo(livres).map((g) => (
        <Section key={g.value} title={g.varios}>
          {g.itens.map((d) => (
            <CheckRow key={d.id} label={d.nome} text={d.descricao ?? undefined} checked={ids.includes(d.id)} onPress={() => setIds(ids.includes(d.id) ? ids.filter((x) => x !== d.id) : [...ids, d.id])} />
          ))}
        </Section>
      ))}
    </Sheet>
  );
}
