import api from '@/api';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { Alert, Badge, Empty } from '@/components/Feedback';
import { CheckRow, Field, FieldError } from '@/components/Field';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { usePaged } from '@/hooks/use-paged';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import useSubmit from '@/hooks/use-submit';
import { type Mensagem, MENSAGEM_TIPO, type MensagemTipo } from '@/model/mensagem';
import type { ScreenProps } from '@/types/navigation';
import { formatDateTime } from '@/utils/format';
import { showInfo } from '@/zustand/dialog';
import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

export function Mensagens({ navigation }: ScreenProps<'Mensagens'>) {
  const list = usePaged<Mensagem>('/api/mensagens/minhas');
  useRefreshOnFocus(list.reload);
  return (
    <Screen area="mensagens" title="Mensagens" plain footer={<Button title="Nova mensagem" icon="pencil" onPress={() => navigation.navigate('NovaMensagem')} />}>
      <PagedList
        list={list}
        render={(m) => (
          <Card className="gap-[8pxh]">
            <View className="flex-row flex-wrap gap-[8pxw]">
              <Badge tone={MENSAGEM_TIPO[m.tipo].tone}>{MENSAGEM_TIPO[m.tipo].label}</Badge>
              {m.anonima && <Badge>Anónima</Badge>}
              <Badge tone={m.estado === 'TRATADA' ? 'success' : 'neutral'}>{m.estado === 'TRATADA' ? 'Tratada' : 'Enviada'}</Badge>
            </View>
            <Txt>{m.texto}</Txt>
            <Txt variant="small">{formatDateTime(m.criado_em)}</Txt>
          </Card>
        )}
        empty={<Empty icon="message" title="Ainda não enviou mensagens." text="Pode pedir assistência, dar uma sugestão ou reportar uma ocorrência." />}
      />
    </Screen>
  );
}

const EXPLICA: Record<MensagemTipo, string> = {
  ASSISTENCIA: 'Preciso de ajuda, oração ou uma visita.',
  SUGESTAO: 'Tenho uma ideia para a igreja.',
  OCORRENCIA: 'Aconteceu algo que a igreja deve saber.',
};

const schema = yup.object({
  tipo: yup.string().required('Escolha o tipo de mensagem.'),
  texto: yup.string().trim().required('Escreva a mensagem.').max(2000, 'A mensagem pode ter no máximo 2000 caracteres.'),
});

export function NovaMensagem({ navigation }: ScreenProps<'NovaMensagem'>) {
  const { message, onSubmit } = useSubmit(async (values: { tipo: string; texto: string; anonima: boolean }) => {
    const r = await api.post('/api/mensagens', values);
    if (!r.ok) return r.error;
    navigation.goBack();
    if (values.anonima) void showInfo('Mensagem anónima enviada', 'A administração não vê quem a enviou.');
    else void showInfo('Mensagem enviada', 'A administração da igreja já a recebeu.');
    return null;
  });
  return (
    <Screen area="mensagens" title="Nova mensagem">
      <Formik initialValues={{ tipo: '', texto: '', anonima: false }} validationSchema={schema} onSubmit={onSubmit}>
        {({ values, setFieldValue, handleSubmit, isSubmitting }) => (
          <View className="gap-[18pxh]">
            <View className="gap-[10pxh]">
              <Txt variant="label">Que tipo de mensagem é?</Txt>
              {(Object.keys(EXPLICA) as MensagemTipo[]).map((t) => (
                <CheckRow key={t} radio label={MENSAGEM_TIPO[t].label} text={EXPLICA[t]} checked={values.tipo === t} onPress={() => void setFieldValue('tipo', t)} />
              ))}
              <FieldError name="tipo" />
            </View>
            <Field name="texto" label="Mensagem" multiline maxLength={2000} hint="Só os administradores da igreja a podem ler." />
            <CheckRow
              label="Enviar de forma anónima"
              text="A administração não vê o seu nome nem o seu contacto, por isso não lhe pode responder."
              checked={values.anonima}
              onPress={() => void setFieldValue('anonima', !values.anonima)}
            />
            <Alert>{message}</Alert>
            <Button title="Enviar" icon="send" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
    </Screen>
  );
}
