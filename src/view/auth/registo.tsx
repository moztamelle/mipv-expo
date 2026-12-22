import { AuthBody, AuthSwitch } from '@/components/Auth';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { CheckRow, Field, FieldError, SelectField } from '@/components/Field';
import { CamposOpcionais, NascimentoESexo } from '@/components/PessoaFields';
import Screen from '@/components/Screen';
import { useFiliais } from '@/hooks/use-reference';
import useSubmit from '@/hooks/use-submit';
import type { ScreenProps } from '@/types/navigation';
import { emailOrPhone, emptyToNull, fullName, nascimentoESexo, optionalDate, password, repeatPassword } from '@/utils/schemas';
import { signup } from '@/viewmodel/auth';
import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

const schema = yup.object({
  name: fullName,
  email_whatsapp: emailOrPhone,
  ...nascimentoESexo,
  data_batismo: optionalDate,
  password,
  repetir: repeatPassword,
  consentimento: yup.boolean().oneOf([true], 'É preciso aceitar para criar a conta.'),
});

const initial = {
  name: '',
  email_whatsapp: '',
  data_nascimento: '',
  sexo: '',
  filial_id: '',
  morada: '',
  estado_civil: '',
  data_batismo: '',
  nivel_academico: '',
  ocupacao: '',
  area_atuacao: '',
  password: '',
  repetir: '',
  consentimento: false,
};

export default function Registo({ navigation }: ScreenProps<'Registo'>) {
  const filiais = useFiliais();
  const { message, onSubmit } = useSubmit(({ repetir: _, ...v }: typeof initial) => signup({ ...emptyToNull(v), password: v.password.trim() }));
  const sede = String(filiais.find((f) => f.e_sede)?.id ?? '');
  return (
    <Screen title="Criar conta">
      <AuthBody small text="Com a conta pode participar nos eventos, inscrever os seus tutelados e falar com a igreja. Os restantes dados pode completar depois, no seu perfil.">
      <Formik initialValues={initial} validationSchema={schema} onSubmit={(v, h) => onSubmit({ ...v, filial_id: v.filial_id || sede }, h)}>
        {({ values, handleSubmit, setFieldValue, isSubmitting, errors, submitCount }) => (
          <View className="gap-[16pxh]">
            <Field name="name" icon="user" label="Nome completo" autoComplete="name" autoCapitalize="words" />
            <Field name="email_whatsapp" icon="message" label="Telemóvel (WhatsApp) ou email" hint="Recebe aqui um código de confirmação. Serve também para entrar." placeholder="Ex.: 84 123 4567" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="username" />
            <NascimentoESexo icons />
            {filiais.length > 1 && (
              <SelectField name="filial_id" icon="building" label="Filial" placeholder={filiais.find((f) => f.e_sede)?.nome} options={filiais.map((f) => ({ value: String(f.id), label: f.nome }))} />
            )}
            {/* Só 1 dos 6 campos opcionais: os restantes preenchem-se depois em Perfil > Os meus dados */}
            <CamposOpcionais icons so={['data_batismo']} />
            <Field name="password" icon="lock" label="Palavra-passe" hint="Entre 6 e 24 caracteres." secure autoCapitalize="none" autoComplete="new-password" />
            <Field name="repetir" icon="lock" label="Repetir a palavra-passe" secure autoCapitalize="none" autoComplete="new-password" />
            <View className="gap-[6pxh]">
              <CheckRow
                label="Aceito que a igreja guarde estes dados"
                text="São usados só para a gestão da igreja. Pode pedir a eliminação da conta a qualquer momento, no seu perfil."
                checked={values.consentimento}
                onPress={() => void setFieldValue('consentimento', !values.consentimento)}
              />
              <FieldError name="consentimento" />
            </View>
            <Alert>{message || (submitCount > 0 && Object.keys(errors).length ? 'Verifique os campos assinalados.' : '')}</Alert>
            <Button title="Criar conta" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
      <AuthSwitch question="Já tem conta?" title="Entrar" onPress={() => navigation.navigate('Login')} />
      </AuthBody>
    </Screen>
  );
}
