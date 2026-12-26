import api from '@/api';
import { batizadoValor } from '@/model/user';
import { porTipo } from '@/model/church';
import Button from '@/components/Button';
import { Section } from '@/components/Card';
import { Alert, ErrorState, Loading } from '@/components/Feedback';
import { CheckRow, Field, SelectField } from '@/components/Field';
import { CamposOpcionais, NascimentoESexo } from '@/components/PessoaFields';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import { useDepartamentos, useFiliais } from '@/hooks/use-reference';
import useSubmit from '@/hooks/use-submit';
import type { MembroDetalhe, Pessoa } from '@/model/user';
import type { ScreenProps } from '@/types/navigation';
import { emptyToNull, fullName, nascimentoESexo, optionalEmail, optionalPhone } from '@/utils/schemas';
import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

const observacoes = yup.string().max(1000, 'Use no máximo 1000 caracteres.');
const schema = yup.object({ name: fullName, ...nascimentoESexo, telemovel: optionalPhone, email: optionalEmail, observacoes });
const schemaTutelado = yup.object({ name: fullName, ...nascimentoESexo, observacoes });

const usePessoa = (id?: number) => useAsync(() => (id ? api.get<MembroDetalhe>(`/api/membros/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);

/** Registar (sem conta) ou editar um membro. */
export function MembroForm(props: ScreenProps<'MembroForm'>) {
  const id = props.route.params?.id;
  const { data, loading, errorText, reload } = usePessoa(id);
  if (id && !data) return <Screen area="familia" title="Editar membro">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  return <FormularioMembro {...props} membro={data} />;
}

function FormularioMembro({ navigation, membro: p }: ScreenProps<'MembroForm'> & { membro: MembroDetalhe | null }) {
  const filiais = useFiliais();
  const departamentos = useDepartamentos().data ?? [];
  const sede = String(filiais.find((f) => f.e_sede)?.id ?? '');
  const initial = {
    name: p?.nome ?? '',
    data_nascimento: p?.data_nascimento ?? '',
    sexo: (p?.sexo ?? '') as string,
    telemovel: p?.telemovel ?? '',
    email: p?.email ?? '',
    filial_id: p?.filial_id ? String(p.filial_id) : '',
    morada: p?.morada ?? '',
    estado_civil: (p?.estado_civil ?? '') as string,
    nivel_academico: (p?.nivel_academico ?? '') as string,
    ocupacao: (p?.ocupacao ?? '') as string,
    area_atuacao: p?.area_atuacao ?? '',
    batizado: batizadoValor(p?.batizado),
    observacoes: p?.observacoes ?? '',
    departamento_ids: [] as number[],
  };
  const { message, onSubmit } = useSubmit(async ({ departamento_ids, ...values }: typeof initial) => {
    const body = { ...emptyToNull(values), filial_id: values.filial_id || sede || null };
    const r = p ? await api.put<Pessoa>(`/api/membros/${p.id}`, body) : await api.post<Pessoa>('/api/membros', { ...body, departamento_ids });
    if (!r.ok) return r.error;
    if (p) navigation.goBack();
    else navigation.replace('Membro', { id: r.data.id });
    return null;
  });
  // O contacto com que a pessoa entra não se altera aqui
  const porEmail = !!p?.login?.includes('@');
  const porTelemovel = !!p?.login && !porEmail;
  const fixo = 'É com este contacto que a pessoa entra: não se altera aqui.';
  return (
    <Screen area="familia" title={p ? 'Editar membro' : 'Registar membro'}>
      {!p && <Txt variant="muted">Para fiéis que não usam a app. O telemóvel e o email não são obrigatórios. Depois de guardar, pode adicionar os tutelados.</Txt>}
      <Formik initialValues={initial} validationSchema={schema} onSubmit={onSubmit}>
        {({ values, errors, submitCount, handleSubmit, setFieldValue, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Field name="name" label="Nome completo" autoCapitalize="words" />
            <NascimentoESexo />
            <Field name="telemovel" label="Telemóvel (opcional)" keyboardType="phone-pad" placeholder="Ex.: 84 123 4567" editable={!porTelemovel} hint={porTelemovel ? fixo : undefined} style={porTelemovel ? { color: '#5b6078' } : undefined} />
            <Field name="email" label="Email (opcional)" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} editable={!porEmail} hint={porEmail ? fixo : undefined} style={porEmail ? { color: '#5b6078' } : undefined} />
            <SelectField name="filial_id" label="Filial" placeholder={filiais.find((f) => f.e_sede)?.nome} hint={p ? 'Os tutelados passam para a mesma filial.' : undefined} options={filiais.map((f) => ({ value: String(f.id), label: f.nome }))} />
            <CamposOpcionais />
            <Field name="observacoes" label="Observações (opcional)" multiline />
            {!p && departamentos.length > 0 && (
              <Section title="Serve na casa do Senhor">
                <Txt variant="small">Opcional. Pode escolher vários. O serviço fica já validado.</Txt>
                {porTipo(departamentos).map((g) => (
                  <React.Fragment key={g.value}>
                    <Txt variant="label">{g.varios}</Txt>
                    {g.itens.map((d) => {
                      const on = values.departamento_ids.includes(d.id);
                      return <CheckRow key={d.id} label={d.nome} checked={on} onPress={() => void setFieldValue('departamento_ids', on ? values.departamento_ids.filter((x) => x !== d.id) : [...values.departamento_ids, d.id])} />;
                    })}
                  </React.Fragment>
                ))}
              </Section>
            )}
            <Alert>{message || (submitCount > 0 && Object.keys(errors).length ? 'Verifique os campos assinalados.' : '')}</Alert>
            <Button title={p ? 'Guardar' : 'Registar membro'} loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
    </Screen>
  );
}

/** Adicionar um tutelado a um membro, ou editar um que já existe. */
export function TuteladoForm(props: ScreenProps<'TuteladoForm'>) {
  const { id } = props.route.params;
  const { data, loading, errorText, reload } = usePessoa(id);
  if (id && !data) return <Screen area="familia" title="Editar tutelado">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  return <FormularioTutelado {...props} tutelado={data} />;
}

function FormularioTutelado({ navigation, route, tutelado: t }: ScreenProps<'TuteladoForm'> & { tutelado: MembroDetalhe | null }) {
  const { membro } = route.params;
  const initial = { name: t?.nome ?? '', data_nascimento: t?.data_nascimento ?? '', sexo: (t?.sexo ?? '') as string, observacoes: t?.observacoes ?? '' };
  const { message, onSubmit } = useSubmit(async (values: typeof initial) => {
    const r = t ? await api.put(`/api/membros/${t.id}`, emptyToNull(values)) : await api.post(`/api/membros/${membro!.id}/tutelados`, emptyToNull(values));
    if (!r.ok) return r.error;
    navigation.goBack();
    return null;
  });
  return (
    <Screen area="familia" title={t ? 'Editar tutelado' : 'Adicionar tutelado'}>
      {membro && <Txt variant="muted">Fica a cargo de <Txt variant="strong">{membro.nome}</Txt> e na mesma filial.</Txt>}
      <Formik initialValues={initial} validationSchema={schemaTutelado} onSubmit={onSubmit}>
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
    </Screen>
  );
}
