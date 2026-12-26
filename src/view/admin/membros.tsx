import api from '@/api';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Card, { Fact, Section } from '@/components/Card';
import { Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import { TextBox } from '@/components/Field';
import Icon from '@/components/Icon';
import PagedList from '@/components/PagedList';
import PhotoEditor from '@/components/PhotoEditor';
import Screen from '@/components/Screen';
import Segments from '@/components/Segments';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import useSearch from '@/hooks/use-search';
import { ESTADO_CIVIL_LABEL, type MembroDetalhe, type MembroLista, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL, SEXO_LABEL, batizadoTexto } from '@/model/user';
import type { ScreenProps } from '@/types/navigation';
import { ageText, formatDay } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import React, { useState } from 'react';
import { View } from 'react-native';

export function GerirMembros({ navigation }: ScreenProps<'GerirMembros'>) {
  const [tipo, setTipo] = useState<'MEMBRO' | 'DEPENDENTE'>('MEMBRO');
  const { text, setText, q } = useSearch(2);
  const list = usePaged<MembroLista>('/api/membros', { tipo, q });
  useRefreshOnFocus(list.reload);
  return (
    <Screen
      area="familia"
      title="Gerir membros"
      plain
      below={<TextBox icon="search" accessibilityLabel="Pesquisar" value={text} onChangeText={setText} autoCorrect={false} placeholder="Nome, telemóvel ou email" />}
      footer={<Button title="Registar membro" icon="plus" onPress={() => navigation.navigate('MembroForm')} />}
    >
      <PagedList
        list={list}
        header={<Segments value={tipo} onChange={setTipo} items={[{ value: 'MEMBRO', label: 'Membros' }, { value: 'DEPENDENTE', label: 'Tutelados' }]} />}
        render={(p) => (
          <Card onPress={() => navigation.navigate('Membro', { id: p.id })} label={p.nome}>
            <View className="flex-row items-center gap-[12pxw]">
              <Avatar name={p.nome} photo={p.foto} />
              <View className="flex-1 gap-[2pxh]">
                <View className="flex-row items-center gap-[8pxw]">
                  <Txt className="flex-1" variant="strong" numberOfLines={1}>{p.nome}</Txt>
                  {tipo === 'MEMBRO' && !p.tem_conta && <Badge>Sem conta</Badge>}
                </View>
                <Txt variant="small" numberOfLines={tipo === 'MEMBRO' ? 1 : 2}>{tipo === 'MEMBRO' ? [p.filial, p.telemovel ?? p.email].filter(Boolean).join(' · ') : p.responsaveis_nomes ? `A cargo de ${p.responsaveis_nomes}` : 'Sem responsável'}</Txt>
              </View>
            </View>
          </Card>
        )}
        empty={<Empty icon="search" title={q ? 'Ninguém com este nome ou contacto.' : 'Ainda não há ninguém registado.'} />}
      />
    </Screen>
  );
}

/** Ficha de um membro ou tutelado, com a família. */
export function MembroView({ navigation, route }: ScreenProps<'Membro'>) {
  const { id } = route.params;
  const { data: p, setData, loading, errorText, reload } = useAsync(() => api.get<MembroDetalhe>(`/api/membros/${id}`), [id]);
  useRefreshOnFocus(reload);
  if (!p) return <Screen area="familia" title="Membro">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  const membro = p.tipo === 'MEMBRO';
  const servicos = p.servicos.filter((s) => s.estado === 'VALIDADO');
  return (
    <Screen
      area="familia"
      title={p.nome}
      subtitle={membro ? 'Membro' : 'Tutelado'}
      onRefresh={() => void reload()}
      refreshing={loading}
      footer={<Button title="Editar dados" icon="pencil" onPress={() => (membro ? navigation.navigate('MembroForm', { id }) : navigation.navigate('TuteladoForm', { id }))} />}
    >
      <Card className="gap-[14pxh]">
        <PhotoEditor semRemover name={p.nome} photo={p.foto} path={`/api/membros/${id}/foto`} onChange={(foto) => setData({ ...p, foto })} />
        <View className="flex-row flex-wrap gap-[6pxw]">
          {p.estado === 'INATIVO' && <Badge tone="danger">Inactivo</Badge>}
          {membro && <Badge tone={p.tem_conta ? 'success' : 'neutral'}>{p.tem_conta ? 'Com conta' : 'Sem conta'}</Badge>}
          {p.papel === 'ADMIN' && <Badge tone="violet">Administrador</Badge>}
          {!p.membresia && <Badge tone="warning">Membresia por confirmar</Badge>}
        </View>
      </Card>
      <Card className="gap-[12pxh]">
        {p.filial && <Fact icon="building">{p.filial}</Fact>}
        {p.data_nascimento && <Fact icon="calendar">{formatDay(p.data_nascimento)} ({ageText(p.data_nascimento)})</Fact>}
        {p.sexo && <Fact icon="user">{SEXO_LABEL[p.sexo]}</Fact>}
        {membro && <Fact icon="message">{[p.telemovel, p.email].filter(Boolean).join(' · ') || 'Sem contactos'}</Fact>}
        {p.morada && <Fact icon="pin">{p.morada}</Fact>}
        {p.estado_civil && <Fact icon="heart">{ESTADO_CIVIL_LABEL[p.estado_civil]}</Fact>}
        {p.nivel_academico && <Fact icon="bulb">{NIVEL_ACADEMICO_LABEL[p.nivel_academico]}</Fact>}
        {(p.ocupacao || p.area_atuacao) && <Fact icon="grid">{[p.ocupacao && OCUPACAO_LABEL[p.ocupacao], p.area_atuacao].filter(Boolean).join(' · ')}</Fact>}
        {batizadoTexto(p.batizado) && <Fact icon="check">Batizado(a): {batizadoTexto(p.batizado)}</Fact>}
        {servicos.length > 0 && <Fact icon="heart">Serve em: {servicos.map((s) => s.departamento).join(', ')}</Fact>}
        {p.observacoes && <Fact icon="info">{p.observacoes}</Fact>}
      </Card>
      {membro ? (
        <Section title="Tutelados">
          {p.tutelados.map((t) => (
            <Card key={t.id} onPress={() => navigation.navigate('TuteladoForm', { id: t.id })} label={`Editar ${t.nome}`}>
              <View className="flex-row items-center gap-[12pxw]">
                <Avatar name={t.nome} photo={t.foto} />
                <View className="flex-1 gap-[2pxh]">
                  <Txt variant="strong">{t.nome}</Txt>
                  <Txt variant="small">{[t.data_nascimento && ageText(t.data_nascimento), t.sexo && SEXO_LABEL[t.sexo]].filter(Boolean).join(' · ') || 'Dados por completar'}</Txt>
                </View>
                <Icon name="pencil" size={calcSize(18, 'w')} />
              </View>
            </Card>
          ))}
          <Button title="Adicionar tutelado" icon="plus" variant="light" onPress={() => navigation.navigate('TuteladoForm', { membro: { id, nome: p.nome } })} />
        </Section>
      ) : (
        <Section title="Responsáveis">
          {p.responsaveis.length ? (
            p.responsaveis.map((r) => (
              <Card key={r.id} onPress={() => navigation.push('Membro', { id: r.id })} label={r.nome}>
                <View className="flex-row items-center gap-[12pxw]">
                  <Avatar name={r.nome} photo={r.foto} />
                  <View className="flex-1"><Txt variant="strong">{r.nome}</Txt><Txt variant="small">{r.confirmada ? r.telemovel ?? 'Sem telemóvel' : 'Convite por aceitar'}</Txt></View>
                </View>
              </Card>
            ))
          ) : (
            <Txt variant="muted">Sem responsável. Ligue-o a um no site de administração.</Txt>
          )}
        </Section>
      )}
    </Screen>
  );
}
