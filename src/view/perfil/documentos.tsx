import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Card, { Fact, Section } from '@/components/Card';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import { CheckRow, DateField, Field, SelectField, TextBox, Wrapper } from '@/components/Field';
import Icon from '@/components/Icon';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Sheet from '@/components/Sheet';
import Txt from '@/components/Txt';
import { colors, FONT, TONES } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import useSearch from '@/hooks/use-search';
import useSubmit from '@/hooks/use-submit';
import { ACCAO, type AccaoDocumento, accoesDe, type Documento, FORMATO, formatSize, podeEditar, situacaoDe, TAMANHO_MAX, type TipoDocumento, VER } from '@/model/documento';
import type { ScreenProps } from '@/types/navigation';
import { formatDateTime, formatDay } from '@/utils/format';
import { calcSize } from '@/utils/normalize';
import { type Anexo, mimeOf, pickDocument, pickPhotoDocument } from '@/utils/pick-document';
import { optionalDate } from '@/utils/schemas';
import useAppInfo from '@/zustand/app-info';
import { confirmAction, showInfo } from '@/zustand/dialog';
import { Formik } from 'formik';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import * as yup from 'yup';

const useTipos = () => useAsync(() => api.get<TipoDocumento[]>('/api/documentos/tipos'), []);

/** Documentos do ministério: para quem serve e para os administradores. */
export function Documentos({ navigation }: ScreenProps<'Documentos'>) {
  const { text, setText, q } = useSearch(2);
  const [tipo, setTipo] = useState<TipoDocumento | null>(null);
  const [ver, setVer] = useState(VER[0]);
  const [escolher, setEscolher] = useState<'tipo' | 'estado' | null>(null);
  const tipos = useTipos();
  const list = usePaged<Documento>('/api/documentos', { q, tipo_id: tipo?.id, ver: ver.value });
  useRefreshOnFocus(() => {
    void list.reload();
    void tipos.reload();
  });
  return (
    <Screen
      area="servico"
      title="Documentos"
      plain
      below={<TextBox icon="search" accessibilityLabel="Pesquisar" value={text} onChangeText={setText} autoCorrect={false} placeholder="Nome, descrição ou notas" />}
      footer={<Button title="Submeter documento" icon="plus" onPress={() => navigation.navigate('DocumentoForm')} />}
    >
      <PagedList
        list={list}
        header={
          <View className="flex-row gap-[10pxw]">
            <Button compact style={{ flex: 1 }} variant="light" title={ver.label} onPress={() => setEscolher('estado')} />
            {!!tipos.data?.length && <Button compact style={{ flex: 1 }} variant="light" title={tipo?.nome ?? 'Todos os tipos'} onPress={() => setEscolher('tipo')} />}
          </View>
        }
        render={(d) => (
          <CartaoDocumento doc={d} onPress={() => navigation.navigate('Documento', { id: d.id })} />
        )}
        empty={<Empty icon="file" title={q || tipo || ver.value ? 'Nenhum documento encontrado.' : 'Ainda não há documentos.'} />}
      />
      {escolher === 'estado' && (
        <Sheet title="Estado" onClose={() => setEscolher(null)}>
          {VER.map((o) => (
            <CheckRow
              key={o.value}
              radio
              label={o.label}
              checked={o.value === ver.value}
              onPress={() => {
                setVer(o);
                setEscolher(null);
              }}
            />
          ))}
        </Sheet>
      )}
      {escolher === 'tipo' && (
        <Sheet title="Tipo de documento" onClose={() => setEscolher(null)}>
          {[null, ...(tipos.data ?? [])].map((t) => (
            <CheckRow
              key={t?.id ?? 0}
              radio
              label={t?.nome ?? 'Todos os tipos'}
              checked={t?.id === tipo?.id}
              onPress={() => {
                setTipo(t);
                setEscolher(null);
              }}
            />
          ))}
        </Sheet>
      )}
    </Screen>
  );
}

/** Folha com o canto dobrado e a cor do formato. */
function Folha({ formato, size = 52 }: { formato: Documento['formato']; size?: number }) {
  const { text, soft } = TONES[FORMATO[formato].tone];
  const w = calcSize(size, 'w');
  return (
    <View style={{ width: w, height: w * 1.2, borderRadius: w * 0.18, backgroundColor: soft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: w * 0.08 }}>
      <View style={{ position: 'absolute', top: 0, right: 0, width: w * 0.28, height: w * 0.28, borderBottomLeftRadius: w * 0.1, backgroundColor: text, opacity: 0.25 }} />
      <Icon name={formato === 'IMAGEM' ? 'image' : 'file'} size={w * 0.42} color={text} />
      <Text allowFontScaling={false} style={{ color: text, fontFamily: FONT[700], fontSize: w * 0.19 }}>{FORMATO[formato].label.toUpperCase()}</Text>
    </View>
  );
}

function CartaoDocumento({ doc: d, onPress }: { doc: Documento; onPress: () => void }) {
  const quem = d.submetido_por_nome ?? 'Pessoa eliminada';
  const s = situacaoDe(d);
  return (
    <Card onPress={onPress} label={`${d.nome}, ${FORMATO[d.formato].label}, ${s.label}`} style={{ padding: 0, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', gap: calcSize(14, 'w'), padding: calcSize(14, 'w') }}>
        <Folha formato={d.formato} />
        <View style={{ flex: 1, gap: calcSize(3, 'h') }}>
          <Txt variant="strong" numberOfLines={2}>{d.nome}</Txt>
          <Txt variant="small" numberOfLines={1}>{d.tipo}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: calcSize(6, 'w'), marginTop: calcSize(2, 'h') }}>
            <Icon name="calendar" size={calcSize(14, 'w')} color={colors.muted} />
            <Txt variant="small">{formatDay(d.data_expediente)}</Txt>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: calcSize(8, 'w'), paddingHorizontal: calcSize(14, 'w'), paddingVertical: calcSize(9, 'h'), borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.page }}>
        <Avatar name={quem} photo={d.submetido_por_foto} size={calcSize(26, 'w')} />
        <View style={{ flex: 1 }}>
          <Txt variant="small" numberOfLines={1}>{quem}</Txt>
        </View>
        <Badge tone={s.tone}>{s.label}</Badge>
      </View>
    </Card>
  );
}

export function DocumentoView({ navigation, route }: ScreenProps<'Documento'>) {
  const { id } = route.params;
  const user = useAppInfo((s) => s.user);
  const { data: d, loading, errorText, reload } = useAsync(() => api.get<Documento>(`/api/documentos/${id}`), [id]);
  useRefreshOnFocus(reload);
  if (!d) return <Screen area="servico" title="Documento">{loading ? <Loading /> : <ErrorState message={errorText} onRetry={() => void reload()} />}</Screen>;
  const admin = user?.papel === 'ADMIN';

  const mudar = async (accao: AccaoDocumento) => {
    const a = ACCAO[accao];
    if (!(await confirmAction({ title: a.pergunta, message: a.texto, confirmLabel: a.label, danger: accao === 'DESCARTAR' }))) return;
    const r = await api.patch(`/api/documentos/${id}/estado`, { accao });
    void reload();
    if (r.ok) void showInfo(a.feito);
    else void showInfo('Não foi possível alterar', errorMessage(r.error));
  };

  return (
    <Screen area="servico" title="Documento" onRefresh={() => void reload()} refreshing={loading} footer={<Button title="Ver documento" icon="file" onPress={() => navigation.navigate('DocumentoVisor', { id, nome: d.nome })} />}>
      <View className="gap-[8pxh]">
        <View className="flex-row flex-wrap gap-[8pxw]">
          <Badge tone={FORMATO[d.formato].tone}>{FORMATO[d.formato].label}</Badge>
          <Badge tone={situacaoDe(d).tone}>{situacaoDe(d).label}</Badge>
          <Badge>{d.tipo}</Badge>
        </View>
        <Txt variant="title">{d.nome}</Txt>
      </View>
      <Txt selectable>{d.descricao}</Txt>
      <Card>
        <View className="gap-[12pxh]">
          <Fact icon="calendar">Data do expediente: {formatDay(d.data_expediente)}</Fact>
          <Fact icon="clock">Submetido em {formatDateTime(d.submetido_em)}</Fact>
          <Fact icon="user">Submetido por {d.submetido_por_nome ?? 'pessoa eliminada'}</Fact>
          <Fact icon="file">{d.ficheiro_nome} ({formatSize(d.tamanho)})</Fact>
        </View>
      </Card>
      {d.notas && (
        <Section title="Notas">
          <Txt selectable>{d.notas}</Txt>
        </Section>
      )}
      {!admin && d.submetido_por === user?.id && d.estado === 'ATIVO' && d.situacao === 'ACEITE' && (
        <Alert tone="info">Este documento já foi aceite. Para o alterar, fale com a administração, que o pode deixar pendente.</Alert>
      )}
      {podeEditar(d, user) && <Button title="Editar" icon="pencil" variant="light" onPress={() => navigation.navigate('DocumentoForm', { id })} />}
      {admin && accoesDe(d).map((a) => <Button key={a} title={ACCAO[a].label} variant={a === 'DESCARTAR' ? 'dangerGhost' : 'light'} onPress={() => void mudar(a)} />)}
    </Screen>
  );
}

const schema = yup.object({
  nome: yup.string().trim().required('Indique o nome do documento.'),
  tipo_id: yup.string().required('Escolha o tipo de documento.'),
  data_expediente: optionalDate.required('Indique a data do expediente.'),
  descricao: yup.string().trim().required('Indique a descrição.'),
});

export function DocumentoForm(props: ScreenProps<'DocumentoForm'>) {
  const id = props.route.params?.id;
  const doc = useAsync(() => (id ? api.get<Documento>(`/api/documentos/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  const tipos = useTipos();
  const title = id ? 'Editar documento' : 'Submeter documento';
  if ((id && !doc.data) || !tipos.data) {
    const erro = doc.errorText || tipos.errorText;
    const recarregar = () => {
      void doc.reload();
      void tipos.reload();
    };
    return <Screen area="servico" title={title}>{erro ? <ErrorState message={erro} onRetry={recarregar} /> : <Loading />}</Screen>;
  }
  if (!tipos.data.length) {
    return (
      <Screen area="servico" title={title}>
        <Empty icon="file" title="Ainda não há tipos de documento." text="Um administrador tem de os criar no site, em Documentos." />
      </Screen>
    );
  }
  return <Formulario {...props} title={title} doc={doc.data} tipos={tipos.data} />;
}

function Formulario({ navigation, title, doc, tipos }: ScreenProps<'DocumentoForm'> & { title: string; doc: Documento | null; tipos: TipoDocumento[] }) {
  const [anexo, setAnexo] = useState<Anexo | null>(null);
  const [erroAnexo, setErroAnexo] = useState('');
  const initial = { nome: doc?.nome ?? '', tipo_id: doc ? String(doc.tipo_id) : '', data_expediente: doc?.data_expediente ?? '', descricao: doc?.descricao ?? '', notas: doc?.notas ?? '', ficheiro: '' };

  const escolher = async (pick: () => Promise<Anexo | null>) => {
    try {
      const a = await pick();
      if (!a) return;
      // As imagens não têm limite aqui: são reduzidas a 500 KB no envio
      const erro = !mimeOf(a.name) ? 'O ficheiro tem de ser uma imagem, PDF, Word ou Excel.' : !a.type.startsWith('image/') && (a.size ?? 0) > TAMANHO_MAX ? 'O ficheiro pode ter no máximo 20 MB.' : '';
      setErroAnexo(erro);
      setAnexo(erro ? null : a);
    } catch {
      void showInfo('Não foi possível escolher o ficheiro', 'Tente outra vez. Se continuar, actualize a aplicação.');
    }
  };

  const { message, onSubmit } = useSubmit(async ({ ficheiro: _, ...values }: typeof initial) => {
    if (!doc && !anexo) return null;
    const r = await api.form<Documento>(doc ? 'put' : 'post', doc ? `/api/documentos/${doc.id}` : '/api/documentos', values, anexo);
    if (!r.ok) {
      const d = r.error.details;
      if (d && typeof d === 'object' && 'ficheiro' in d) setErroAnexo(String((d as Record<string, unknown>).ficheiro));
      return r.error;
    }
    if (doc) navigation.goBack();
    else navigation.replace('Documento', { id: r.data.id });
    void (doc ? showInfo('Alterações guardadas') : showInfo('Documento submetido', 'Fica pendente até um administrador o aceitar.'));
    return null;
  });

  return (
    <Screen area="servico" title={title}>
      <Formik initialValues={initial} validationSchema={schema} onSubmit={onSubmit}>
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[18pxh]">
            <Wrapper label={doc ? 'Trocar o ficheiro (opcional)' : 'Ficheiro'} hint="Imagem, PDF, Word ou Excel. PDF, Word e Excel até 20 MB." error={erroAnexo}>
              {(anexo || doc) && (
                <Card>
                  <Fact icon="file">{anexo ? `${anexo.name}${anexo.size ? ` (${formatSize(anexo.size)})` : ''}` : `Actual: ${doc!.ficheiro_nome}`}</Fact>
                </Card>
              )}
              <View className="flex-row gap-[10pxw]">
                <Button compact className="flex-1" variant="light" icon="file" title="Ficheiro" onPress={() => void escolher(pickDocument)} />
                <Button compact className="flex-1" variant="light" icon="camera" title="Foto" onPress={() => void escolher(pickPhotoDocument)} />
              </View>
            </Wrapper>
            <Field name="nome" label="Nome" maxLength={200} />
            <SelectField name="tipo_id" label="Tipo de documento" options={tipos.map((t) => ({ value: String(t.id), label: t.nome }))} />
            <DateField name="data_expediente" label="Data do expediente" hint="Dia/mês/ano. Ex.: 21/12/2026" />
            <Field name="descricao" label="Descrição" multiline maxLength={2000} />
            <Field name="notas" label="Notas (opcional)" multiline maxLength={2000} />
            {!doc && <Txt variant="small">A data de submissão e o seu nome ficam registados automaticamente.</Txt>}
            <Alert>{message}</Alert>
            <Button
              title={doc ? 'Guardar' : 'Submeter'}
              icon={doc ? undefined : 'send'}
              loading={isSubmitting}
              onPress={() => {
                if (!doc && !anexo && !erroAnexo) setErroAnexo('Escolha o ficheiro.');
                handleSubmit();
              }}
            />
          </View>
        )}
      </Formik>
    </Screen>
  );
}
