import { calcSize } from '@/utils/normalize';
import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Card, { Section } from '@/components/Card';
import { Alert, Empty, ErrorState, Loading } from '@/components/Feedback';
import { Field } from '@/components/Field';
import { NascimentoESexo } from '@/components/PessoaFields';
import Icon, { type IconName } from '@/components/Icon';
import PhotoEditor from '@/components/PhotoEditor';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { AREAS, type Tone, TONES } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import useSubmit from '@/hooks/use-submit';
import type { Familia, Tutelado } from '@/model/familia';
import { SEXO_LABEL } from '@/model/user';
import type { ScreenProps } from '@/types/navigation';
import { ageText, formatDay } from '@/utils/format';
import { emailOrPhone, emptyToNull, fullName, nascimentoESexo } from '@/utils/schemas';
import useAppInfo from '@/zustand/app-info';
import { confirmAction, showInfo } from '@/zustand/dialog';
import { Formik } from 'formik';
import React, { type ReactNode, useState } from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

export function FamiliaView({ navigation }: ScreenProps<'Familia'>) {
  const { data, loading, errorText, reload } = useAsync(() => api.get<Familia>('/api/familia'), []);
  useRefreshOnFocus(reload);

  const run = async (call: Promise<Awaited<ReturnType<typeof api.delete>>>) => {
    const r = await call;
    if (!r.ok) void showInfo('Não foi possível concluir', errorMessage(r.error));
    void reload();
  };

  return (
    <Screen area="familia"
      title="A minha família"
      onRefresh={() => void reload()}
      refreshing={loading && !!data}
      footer={<Button title="Adicionar tutelado" icon="plus" onPress={() => navigation.navigate('Tutelado')} />}
    >
      {!data && (loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />)}
      {data?.convites_recebidos.map((c) => (
        <Card className="gap-[12pxh]" key={c.id}>
          <Txt><Txt variant="strong">{c.convidado_por_nome ?? 'Alguém'}</Txt> convidou-o(a) a ser também responsável de <Txt variant="strong">{c.tutelado}</Txt>.</Txt>
          <View className="flex-row gap-[10pxw]">
            <Button className="flex-1" compact title="Aceitar" onPress={() => void run(api.patch(`/api/familia/convites/${c.id}`, { aceitar: true }))} />
            <Button className="flex-1" compact title="Recusar" variant="ghost" onPress={() => void run(api.patch(`/api/familia/convites/${c.id}`, { aceitar: false }))} />
          </View>
        </Card>
      ))}
      {data && (
        <Section title="Tutelados">
          {!data.tutelados.length && <Card><Empty icon="users" title="Ainda não tem tutelados." text="Adicione as crianças ou outras pessoas a seu cargo, para as inscrever nos eventos." /></Card>}
          {data.tutelados.map((t) => (
            <TuteladoCard key={t.id} tutelado={t} onPress={() => navigation.navigate('Tutelado', { tutelado: t })} />
          ))}
        </Section>
      )}
      {!!data?.convites_enviados.length && (
        <Section title="Convites enviados">
          {data.convites_enviados.map((c) => (
            <Card className="gap-[10pxh]" key={c.id}>
              <Txt>{c.responsavel} ainda não respondeu ao convite para ser responsável de {c.tutelado}.</Txt>
              <Button
                compact
                title="Cancelar convite"
                variant="ghost"
                onPress={async () => {
                  if (await confirmAction({ title: 'Cancelar o convite?', confirmLabel: 'Cancelar convite', danger: true })) await run(api.delete(`/api/familia/convites/${c.id}`));
                }}
              />
            </Card>
          ))}
        </Section>
      )}
    </Screen>
  );
}

function TuteladoCard({ tutelado: t, onPress }: { tutelado: Tutelado; onPress: () => void }) {
  return (
    <Card className="p-0 overflow-hidden" onPress={onPress} label={`Editar ${t.nome}`}>
      <View className="p-[16pxw] gap-[14pxh]">
        <View className="flex-row items-center gap-[14pxw]">
          <Avatar name={t.nome} photo={t.foto} size={calcSize(60, 'w')} />
          <View className="flex-1 gap-[2pxh]">
            <Txt variant="h2" numberOfLines={2}>{t.nome}</Txt>
            {t.data_nascimento && <Txt variant="muted">{ageText(t.data_nascimento)}</Txt>}
          </View>
          <View className="h-[38pxw] w-[38pxw] items-center justify-center rounded-full bg-primary-soft">
            <Icon name="pencil" size={calcSize(18, 'w')} color={AREAS.familia.icon} />
          </View>
        </View>
        {(t.data_nascimento || t.sexo) && (
          <View className="flex-row flex-wrap gap-x-[20pxw] gap-y-[8pxh] border-t border-border pt-[14pxh]">
            {t.data_nascimento && <Dado icon="calendar" color={AREAS.eventos.icon}>{formatDay(t.data_nascimento)}</Dado>}
            {t.sexo && <Dado icon="user" color={AREAS.mensagens.icon}>{SEXO_LABEL[t.sexo]}</Dado>}
          </View>
        )}
        {t.observacoes && (
          <View className="rounded-[14pxw] bg-page p-[12pxw] gap-[2pxh]">
            <Txt variant="small">Observações</Txt>
            <Txt variant="label" className="font-inter-400">{t.observacoes}</Txt>
          </View>
        )}
      </View>
      {(!t.sexo || !t.data_nascimento) && <Faixa tone="warning" icon="warning">Faltam dados: toque para completar.</Faixa>}
      {t.maior_de_idade && <Faixa tone="info" icon="info">Já tem 18 anos ou mais: fale com a igreja para ter conta própria.</Faixa>}
    </Card>
  );
}

const Dado = ({ icon, color, children }: { icon: IconName; color: string; children: ReactNode }) => (
  <View className="flex-row items-center gap-[8pxw]">
    <Icon name={icon} size={calcSize(18, 'w')} color={color} />
    <Txt variant="label">{children}</Txt>
  </View>
);

/** Aviso colorido no fundo do cartão. */
const Faixa = ({ tone, icon, children }: { tone: Tone; icon: IconName; children: ReactNode }) => (
  <View className="flex-row items-center px-[16pxw] py-[12pxh] gap-[10pxw]" style={{ backgroundColor: TONES[tone].soft }}>
    <Icon name={icon} size={calcSize(18, 'w')} color={TONES[tone].text} />
    <Txt className="flex-1" variant="small" style={{ color: TONES[tone].text }}>{children}</Txt>
  </View>
);

const schema = yup.object({ name: fullName, ...nascimentoESexo, observacoes: yup.string().max(1000, 'Use no máximo 1000 caracteres.') });

type Values = Record<'name' | 'data_nascimento' | 'sexo' | 'observacoes', string>;

/** Adicionar ou editar um tutelado. */
export function TuteladoView({ navigation, route }: ScreenProps<'Tutelado'>) {
  const t = route.params?.tutelado;
  const me = useAppInfo((s) => s.user);
  const [foto, setFoto] = useState(t?.foto ?? null);
  const { message, onSubmit } = useSubmit(async (values: Values) => {
    const r = t ? await api.put(`/api/familia/${t.id}`, emptyToNull(values)) : await api.post('/api/familia', emptyToNull(values));
    if (!r.ok) return r.error;
    navigation.goBack();
    return null;
  });
  const outros = (t?.responsaveis ?? []).filter((r) => r.id !== me?.id);

  const retirar = async () => {
    const confirmados = outros.filter((r) => r.confirmada);
    const ok = await confirmAction({
      title: `Retirar ${t!.nome}?`,
      message: confirmados.length
        ? `Deixa de ser responsável. Continua a cargo de ${confirmados.map((r) => r.nome).join(', ')}.`
        : 'Deixa de aparecer na sua família e não pode ser inscrito(a) em eventos. Para o(a) voltar a ter, fale com a igreja.',
      confirmLabel: 'Retirar da família',
      danger: true,
    });
    if (!ok) return;
    const r = await api.delete(`/api/familia/${t!.id}`);
    if (r.ok) navigation.goBack();
    else void showInfo('Não foi possível concluir', errorMessage(r.error));
  };

  return (
    <Screen area="familia" title={t ? 'Editar tutelado' : 'Adicionar tutelado'}>
      {t && (
        <Card>
          <PhotoEditor name={t.nome} photo={foto} path={`/api/familia/${t.id}/foto`} onChange={setFoto} />
        </Card>
      )}
      <Formik
        initialValues={{ name: t?.nome ?? '', data_nascimento: t?.data_nascimento ?? '', sexo: t?.sexo ?? '', observacoes: t?.observacoes ?? '' }}
        validationSchema={schema}
        onSubmit={onSubmit}
      >
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Field name="name" label="Nome completo" autoCapitalize="words" />
            <NascimentoESexo />
            <Field name="observacoes" label="Observações (opcional)" hint="Ex.: alergias ou cuidados a ter nos eventos." multiline />
            <Alert>{message}</Alert>
            <Button title="Guardar" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
      {t && (
        <View className="border-t border-border pt-[20pxh] gap-[12pxh]">
          {outros.length ? (
            <Txt variant="muted">Também responsável: {outros.map((r) => `${r.nome}${r.confirmada ? '' : ' (convite por aceitar)'}`).join(', ')}.</Txt>
          ) : (
            <Button title="Convidar outro responsável" icon="plus" variant="light" onPress={() => navigation.navigate('ConvidarResponsavel', { id: t.id, nome: t.nome })} />
          )}
          <Button title="Retirar da minha família" variant="dangerGhost" onPress={() => void retirar()} />
        </View>
      )}
    </Screen>
  );
}

export function ConvidarResponsavel({ navigation, route }: ScreenProps<'ConvidarResponsavel'>) {
  const { id, nome } = route.params;
  const { message, onSubmit } = useSubmit(async (v: { email_whatsapp: string }) => {
    const r = await api.post<{ responsavel: string }>(`/api/familia/${id}/convite`, { email_whatsapp: v.email_whatsapp.trim() });
    if (!r.ok) return r.error;
    navigation.navigate('Familia');
    void showInfo('Convite enviado', `${r.data.responsavel} tem de o aceitar na app.`);
    return null;
  });
  return (
    <Screen area="familia" title="Convidar responsável">
      <Txt variant="muted">A outra pessoa passa também a poder inscrever <Txt variant="strong">{nome}</Txt> nos eventos. Precisa de ter conta na app.</Txt>
      <Formik initialValues={{ email_whatsapp: '' }} validationSchema={yup.object({ email_whatsapp: emailOrPhone })} onSubmit={onSubmit}>
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Field name="email_whatsapp" label="Telemóvel ou email da pessoa" placeholder="Ex.: 84 123 4567" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
            <Alert>{message}</Alert>
            <Button title="Enviar convite" icon="send" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
    </Screen>
  );
}

