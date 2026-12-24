import api from '@/api';
import { nomeComTipo, porTipo } from '@/model/church';
import { errorMessage } from '@/api/api-response-status';
import { fileUrl } from '@/api/setup';
import Button from '@/components/Button';
import { Section } from '@/components/Card';
import { CAPA } from '@/components/ConteudoCard';
import { Alert, ErrorState, Loading } from '@/components/Feedback';
import { CheckRow, DateTimeField, Field, SelectField } from '@/components/Field';
import ResponsaveisField from '@/components/ResponsaveisField';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { useAsync } from '@/hooks/use-async';
import { useDepartamentos, useFiliais } from '@/hooks/use-reference';
import useSubmit from '@/hooks/use-submit';
import { type Evento, type EventoDetalhe, PUBLICO_LABEL, type Responsavel } from '@/model/evento';
import type { ScreenProps } from '@/types/navigation';
import { toDateTimeInput } from '@/utils/format';
import { pickPhoto } from '@/utils/pick-photo';
import { emptyToNull, optionalDateTime } from '@/utils/schemas';
import { confirmAction, showInfo } from '@/zustand/dialog';
import { Image } from 'expo-image';
import { Formik } from 'formik';
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

const schema = yup.object({
  titulo: yup.string().trim().required('Indique o título.'),
  descricao: yup.string().trim().required('Indique a descrição.'),
  inicio: optionalDateTime.required('Indique a data e a hora de início.'),
  fim: optionalDateTime,
  prazo_inscricao: optionalDateTime,
  local: yup.string().trim().required('Indique o local (ou "Online").'),
  vagas: yup.string().matches(/^[1-9]\d*$/, { message: 'Tem de ser um número maior que zero.', excludeEmptyString: true }),
  departamento_id: yup.string().required('Escolha quem organiza o evento.'),
});

export default function EventoForm(props: ScreenProps<'EventoForm'>) {
  const id = props.route.params?.id;
  const { data, loading, errorText, reload } = useAsync(() => (id ? api.get<EventoDetalhe>(`/api/eventos/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  if (id && !data) return <Screen area="eventos" title="Editar evento">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  return <Formulario {...props} evento={data} />;
}

/** Um evento novo guarda-se como rascunho; publicar é o último passo, porque avisa as pessoas. */
function Formulario({ navigation, route, evento: e }: ScreenProps<'EventoForm'> & { evento: Evento | null }) {
  const filiais = useFiliais();
  const departamentos = useDepartamentos().data ?? [];
  const [cartaz, setCartaz] = useState<string | null>(null);
  const [falta, setFalta] = useState(route.params?.erro ?? '');
  // O botão usado: a referência decide o envio, o estado só mostra qual está a carregar
  const publicar = useRef(false);
  const [aPublicar, setAPublicar] = useState(false);
  const publicado = e?.estado === 'PUBLICADO';

  const initial = {
    titulo: e?.titulo ?? '',
    descricao: e?.descricao ?? '',
    inicio: toDateTimeInput(e?.inicio),
    fim: toDateTimeInput(e?.fim),
    local: e?.local ?? '',
    filial_id: e?.filial_id ? String(e.filial_id) : '',
    link_online: e?.link_online ?? '',
    departamento_id: e?.departamento_id ? String(e.departamento_id) : '',
    responsaveis: e?.responsaveis ?? ([] as Responsavel[]),
    responsavel_contacto: e?.responsavel_contacto ?? '',
    vagas: e?.vagas ? String(e.vagas) : '',
    prazo_inscricao: toDateTimeInput(e?.prazo_inscricao),
    permite_tutelados: e?.permite_tutelados ?? true,
    para: e?.apenas_servos ? 'SERVOS' : 'TODOS',
    publico_alvo: e?.publico_alvo ?? 'TODOS',
  };

  const { message, onSubmit } = useSubmit(async (values: typeof initial) => {
    setFalta('');
    const { para, ...resto } = values;
    const apenas_servos = para === 'SERVOS';
    const body = { ...emptyToNull(resto), apenas_servos, permite_tutelados: !apenas_servos && values.permite_tutelados, responsaveis: values.responsaveis.map((r) => r.id) };
    const r = e ? await api.put<Evento>(`/api/eventos/${e.id}`, body) : await api.post<Evento>('/api/eventos', body);
    if (!r.ok) return r.error;
    const url = `/api/eventos/${r.data.id}`;
    const falhou = (erro: string) => {
      // Já foi criado: continua na edição, para não criar outro ao guardar de novo
      if (e) setFalta(erro);
      else navigation.replace('EventoForm', { id: r.data.id, erro });
      return null;
    };
    if (cartaz) {
      const imagem = await api.upload(`${url}/imagem`, 'imagem', cartaz);
      if (!imagem.ok) return falhou(`Os dados foram guardados, mas o cartaz não: ${errorMessage(imagem.error)}`);
      setCartaz(null);
    }
    if (publicar.current && r.data.estado === 'RASCUNHO') {
      const p = await api.patch(`${url}/estado`, { estado: 'PUBLICADO' });
      if (!p.ok) return falhou(`Ficou guardado como rascunho, mas não foi publicado: ${errorMessage(p.error)}`);
    }
    if (e) navigation.goBack();
    else navigation.replace('Evento', { id: r.data.id });
    return null;
  });

  const enviar = (publica: boolean, submit: () => void) => {
    publicar.current = publica;
    setAPublicar(publica);
    submit();
  };

  const escolherCartaz = async () => {
    try {
      const uri = await pickPhoto(true);
      if (uri) setCartaz(uri);
    } catch {
      void showInfo('Não foi possível abrir esta imagem', 'Escolha outra.');
    }
  };

  const cancelar = async () => {
    const ok = await confirmAction({
      title: 'Cancelar este evento?',
      message: publicado ? 'Os inscritos e interessados são avisados. Não pode ser desfeito.' : 'Não pode ser desfeito.',
      confirmLabel: 'Cancelar evento',
      danger: true,
    });
    if (!ok) return;
    const r = await api.patch(`/api/eventos/${e!.id}/estado`, { estado: 'CANCELADO' });
    if (r.ok) navigation.goBack();
    else void showInfo('Não foi possível cancelar', errorMessage(r.error));
  };

  const opcoes = porTipo(departamentos).flatMap((g) => g.itens.map((d) => ({ value: String(d.id), label: nomeComTipo(d) })));
  // O departamento do evento pode ter sido desactivado entretanto
  if (e?.departamento_id && !opcoes.some((o) => o.value === String(e.departamento_id))) opcoes.push({ value: String(e.departamento_id), label: e.departamento ?? '' });
  const imagem = cartaz ?? (e?.imagem ? fileUrl(e.imagem) : null);

  return (
    <Screen area="eventos" title={e ? 'Editar evento' : 'Criar evento'}>
      {publicado && <Alert tone="info">Se mudar a data, a hora ou o local, os inscritos e interessados são avisados.</Alert>}
      <Formik initialValues={initial} validationSchema={schema} onSubmit={onSubmit}>
        {({ values, errors, submitCount, handleSubmit, setFieldValue, isSubmitting }) => (
          <View className="gap-[26pxh]">
            <Section title="Evento">
              <Field name="titulo" label="Título" />
              <Field name="descricao" label="Descrição" multiline />
              <View className="gap-[10pxh]">
                <Txt variant="label">Cartaz (opcional)</Txt>
                {imagem && <Image source={imagem} style={[{ width: '100%' }, CAPA]} className="rounded-[16pxw]" contentFit="cover" accessibilityLabel="Cartaz escolhido" />}
                <Button compact title={imagem ? 'Trocar cartaz' : 'Escolher cartaz'} icon="camera" variant="light" onPress={() => void escolherCartaz()} />
                <Txt variant="small">Na horizontal, 16:9. Pode recortar depois de escolher.</Txt>
              </View>
            </Section>
            <Section title="Data e local">
              <DateTimeField name="inicio" label="Início" hint="Ex.: 24/12/2026 às 18:30" />
              <DateTimeField name="fim" label="Fim (opcional)" />
              <Field name="local" label="Local" placeholder="Sede, ou Online" />
              <SelectField name="filial_id" label="Filial" placeholder="Todas as filiais" clearLabel="Todas as filiais" options={filiais.map((f) => ({ value: String(f.id), label: f.nome }))} />
              <Field name="link_online" label="Link online (opcional)" placeholder="https://…" keyboardType="url" autoCapitalize="none" autoCorrect={false} />
            </Section>
            <Section title="Organização">
              <SelectField name="departamento_id" label="Organizado por" hint="O departamento, ministério ou órgão que organiza o evento." options={opcoes} />
              <ResponsaveisField name="responsaveis" />
              <Field name="responsavel_contacto" label="Contacto do responsável (opcional)" />
            </Section>
            <Section title="Inscrições">
              <Field name="vagas" label="Vagas (opcional)" hint="Vazio: sem limite. Cada tutelado ocupa uma vaga." keyboardType="number-pad" />
              <DateTimeField name="prazo_inscricao" label="Data limite para participar (opcional)" hint="Depois desta data e hora, ninguém pode participar nem marcar interesse. Vazio: até ao início do evento." />
              <SelectField name="para" label="Para quem é o evento" hint={values.para === 'SERVOS' ? 'Só quem serve num departamento, ministério ou órgão o vê e pode participar ou marcar interesse.' : 'Todos o vêem e podem participar.'}
                options={[{ value: 'TODOS', label: 'Para todos' }, { value: 'SERVOS', label: 'Só para quem serve na igreja' }]} />
              {values.para === 'SERVOS'
                ? <Txt variant="small">Só para quem serve: não se inscrevem tutelados.</Txt>
                : <CheckRow label="Os fiéis podem inscrever os seus tutelados" checked={values.permite_tutelados} onPress={() => void setFieldValue('permite_tutelados', !values.permite_tutelados)} />}
              <SelectField name="publico_alvo" label="Público-alvo" hint="Quem recebe o aviso quando o evento é publicado." options={Object.entries(PUBLICO_LABEL).map(([value, label]) => ({ value, label }))} />
            </Section>
            <View className="gap-[12pxh]">
              <Alert>{falta || message || (submitCount > 0 && Object.keys(errors).length ? 'Verifique os campos assinalados.' : '')}</Alert>
              {publicado ? (
                <Button title="Guardar" loading={isSubmitting} onPress={handleSubmit} />
              ) : (
                <>
                  <Button
                    title="Publicar evento"
                    icon="send"
                    loading={isSubmitting && aPublicar}
                    disabled={isSubmitting && !aPublicar}
                    onPress={async () => {
                      if (!(await confirmAction({ title: 'Publicar o evento?', message: `O aviso é enviado agora. Público-alvo: ${PUBLICO_LABEL[values.publico_alvo].toLowerCase()}.`, confirmLabel: 'Publicar' }))) return;
                      enviar(true, handleSubmit);
                    }}
                  />
                  <Button
                    title="Guardar como rascunho"
                    variant="ghost"
                    loading={isSubmitting && !aPublicar}
                    disabled={isSubmitting && aPublicar}
                    onPress={() => enviar(false, handleSubmit)}
                  />
                </>
              )}
              {e && <Button title="Cancelar evento" variant="dangerGhost" onPress={() => void cancelar()} />}
            </View>
          </View>
        )}
      </Formik>
    </Screen>
  );
}
