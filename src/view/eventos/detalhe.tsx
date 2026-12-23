import Button from '@/components/Button';
import Card, { Fact, MenuRow } from '@/components/Card';
import { EventoBadge } from '@/components/EventoCard';
import { Alert, ErrorState, Loading } from '@/components/Feedback';
import { CheckRow } from '@/components/Field';
import Poster from '@/components/Poster';
import Screen from '@/components/Screen';
import Sheet from '@/components/Sheet';
import Txt from '@/components/Txt';
import { estadoInscricao, type EventoDetalhe } from '@/model/evento';
import type { Tutelado } from '@/model/familia';
import type { ScreenProps } from '@/types/navigation';
import { ageText, dayAndMonth, formatDateTime, formatPeriod } from '@/utils/format';
import { openLink } from '@/utils/open-link';
import useEvento, { prazoTerminou } from '@/viewmodel/evento';
import React, { useState } from 'react';
import { View } from 'react-native';

const nomes = (list: { nome: string }[]) => list.map((t) => t.nome).join(', ');

/** Por que motivo já não se pode inscrever (null: pode). A data limite vê-se à parte: os botões ficam e explicam-na. */
const fechado = (e: EventoDetalhe) => {
  if (e.estado === 'RASCUNHO') return 'Rascunho: ainda não foi publicado.';
  if (e.estado === 'CANCELADO') return 'Este evento foi cancelado.';
  if (e.estado === 'CONCLUIDO' || new Date(e.fim ?? e.inicio) < new Date()) return 'Este evento já terminou.';
  if (new Date(e.inicio) <= new Date()) return 'Este evento já começou.';
  return null;
};

export default function EventoDetalheView({ route, navigation }: ScreenProps<'Evento'>) {
  const vm = useEvento(route.params.id);
  const e = vm.evento;
  if (!e) return <Screen area="eventos" title="Evento">{vm.loading ? <Loading /> : <ErrorState message={vm.errorText} onRetry={() => void vm.reload()} />}</Screen>;

  const minha = vm.user ? e.minha_inscricao : null;
  const participo = minha?.estado === 'PARTICIPA';
  const soTutelados = participo && !minha.titular_participa;
  const motivo = fechado(e);
  const encerrado = !motivo && prazoTerminou(e);
  const porComecar = e.estado === 'PUBLICADO' && new Date(e.inicio) > new Date();
  const podeInscrever = !motivo && !encerrado && (vm.user?.e_servo || vm.user?.papel === 'ADMIN');

  const admin = vm.user?.papel === 'ADMIN';
  const respondo = e.responsaveis.some((r) => r.id === vm.user?.id);
  const { day, month } = dayAndMonth(e.inicio);

  const footer = (
    <>
      {motivo && !participo && <Txt className="text-center" variant="muted">{motivo}</Txt>}
      {!motivo && !participo && (
        <View className="flex-row gap-[10pxw]">
          <Button className="flex-1" title={e.lotado && !encerrado ? 'Evento lotado' : 'Participar'} disabled={e.lotado && !encerrado} loading={vm.busy === 'participar'} onPress={() => void vm.abrirParticipar()} />
          {!minha && <Button className="flex-1" title="Tenho interesse" variant="light" loading={vm.busy === 'interesse'} onPress={() => void vm.interesse()} />}
        </View>
      )}
      {!motivo && e.permite_tutelados && vm.user && (!e.lotado || participo || encerrado) && <Button title="Tutelados Participantes" icon="users" variant="light" loading={vm.busy === 'participar'} onPress={() => void vm.abrirTutelados()} />}
      {minha && porComecar && <Button title={soTutelados ? 'Cancelar inscrição dos tutelados' : participo ? 'Cancelar participação' : 'Retirar interesse'} variant="dangerGhost" loading={vm.busy === 'cancelar'} onPress={() => void vm.cancelar()} />}
      {participo && !porComecar && <Txt className="text-center" variant="muted">{motivo}</Txt>}
    </>
  );

  return (
    <Screen area="eventos" cover={
        <Poster imagem={e.imagem}>
          <Txt className="text-accent text-[56pxw] leading-[60pxw]" variant="title">{day}</Txt>
          <Txt className="text-accent" variant="h2">{month}</Txt>
        </Poster>
      }
      onRefresh={() => void vm.reload()} refreshing={vm.loading} footer={footer}>
      <View className="gap-[8pxh]">
        <EventoBadge evento={e} inscricao={estadoInscricao(minha?.estado, minha?.titular_participa)} />
        <Txt variant="title">{e.titulo}</Txt>
      </View>
      {participo && (
        <Alert tone="success">
          {soTutelados ? `Inscreveu os seus tutelados: ${nomes(minha.tutelados)}.` : minha.tutelados.length ? `A sua inscrição está feita. Vai com: ${nomes(minha.tutelados)}.` : 'A sua inscrição está feita.'}
        </Alert>
      )}
      {encerrado && <Alert tone="warning">As manifestações de interesse para este evento já encerraram.</Alert>}
      {e.lotado && !motivo && !encerrado && !participo && <Alert tone="warning">Já não há vagas. Se marcar “Tenho interesse”, é lembrado na véspera.</Alert>}
      <Card className="gap-[12pxh]">
        <Fact icon="calendar">{formatPeriod(e.inicio, e.fim)}</Fact>
        <Fact icon="pin">{e.local}{e.filial ? ` · ${e.filial}` : ''}</Fact>
        {e.departamento && <Fact icon="grid">Organizado por: {e.departamento}</Fact>}
        {e.apenas_servos && <Fact icon="heart">Só para quem serve na igreja</Fact>}
        {e.vagas !== null && <Fact icon="users">{e.lotado ? `Lotado (${e.vagas} ${e.vagas === 1 ? 'vaga' : 'vagas'})` : `Restam ${e.vagas_restantes} de ${e.vagas} ${e.vagas === 1 ? 'vaga' : 'vagas'}`}</Fact>}
        {e.prazo_inscricao && <Fact icon="clock">Inscrições até {formatDateTime(e.prazo_inscricao)}</Fact>}
        {e.responsaveis.length > 0 && <Fact icon="user">Responsáveis: {nomes(e.responsaveis)}</Fact>}
        {e.responsavel_contacto && <Fact icon="message">Contacto: {e.responsavel_contacto}</Fact>}
      </Card>
      {(admin || respondo) && e.estado !== 'RASCUNHO' && (
        <Card className="p-0">
          <MenuRow
            icon="users"
            tone="success"
            title="Ver quem vai"
            text={`${e.ocupadas} ${e.ocupadas === 1 ? 'pessoa participa' : 'pessoas participam'} · ${e.interessados} ${e.interessados === 1 ? 'tem' : 'têm'} interesse`}
            onPress={() => navigation.navigate('Inscritos', { id: e.id })}
            last
          />
        </Card>
      )}
      {admin && ['RASCUNHO', 'PUBLICADO'].includes(e.estado) && <Button title="Editar evento" icon="pencil" variant="light" onPress={() => navigation.navigate('EventoForm', { id: e.id })} />}
      <Txt selectable>{e.descricao}</Txt>
      {e.link_online && <Button title="Abrir link online" icon="link" variant="light" onPress={() => void openLink(e.link_online!)} />}
      {podeInscrever && (
        <Button title="Inscrever membro sem conta" icon="plus" variant="ghost" onPress={() => navigation.navigate('InscreverMembro', { id: e.id, titulo: e.titulo, permiteTutelados: e.permite_tutelados })} />
      )}
      {vm.familia && (
        <QuemVai evento={e} tutelados={vm.familia.tutelados} euInicial={vm.familia.eu} loading={vm.busy === 'participar'} onClose={vm.fecharFamilia} onConfirm={(ids, eu) => void vm.participar(ids, eu)} />
      )}
    </Screen>
  );
}

function QuemVai({ evento: e, tutelados, euInicial, loading, onClose, onConfirm }: { evento: EventoDetalhe; tutelados: Tutelado[]; euInicial: boolean; loading: boolean; onClose: () => void; onConfirm: (ids: number[], eu: boolean) => void }) {
  const m = e.minha_inscricao?.estado === 'PARTICIPA' ? e.minha_inscricao : null;
  const [ids, setIds] = useState<number[]>(m ? m.tutelados.map((t) => t.id) : []);
  const [eu, setEu] = useState(euInicial);
  const total = ids.length + (eu ? 1 : 0);
  // As vagas que já ocupo continuam a ser minhas
  const livres = e.vagas_restantes === null ? Infinity : e.vagas_restantes + (m ? m.tutelados.length + (m.titular_participa ? 1 : 0) : 0);
  const titulo = !total ? 'Escolha quem vai' : !eu ? (ids.length === 1 ? 'Inscrever 1 tutelado' : `Inscrever ${ids.length} tutelados`) : total === 1 ? 'Confirmar: vou só eu' : `Confirmar: ${total} pessoas`;
  return (
    <Sheet
      title="Quem vai?"
      onClose={onClose}
      footer={
        <>
          {total > livres && <Alert tone="warning">{livres === 1 ? 'Só resta 1 vaga.' : `Só restam ${livres} vagas.`} Escolha menos pessoas.</Alert>}
          <Button title={titulo} loading={loading} disabled={!total || total > livres} onPress={() => onConfirm(ids, eu)} />
        </>
      }
    >
      <Txt variant="muted">Marque quem vai ao evento. Pode inscrever só os tutelados, sem ir também. Cada pessoa ocupa uma vaga.</Txt>
      <CheckRow label="Eu também vou" checked={eu} onPress={() => setEu(!eu)} />
      {tutelados.map((t) => (
        <CheckRow
          key={t.id}
          label={t.nome}
          text={t.data_nascimento ? ageText(t.data_nascimento) : undefined}
          checked={ids.includes(t.id)}
          onPress={() => setIds(ids.includes(t.id) ? ids.filter((x) => x !== t.id) : [...ids, t.id])}
        />
      ))}
    </Sheet>
  );
}
