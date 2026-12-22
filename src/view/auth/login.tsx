import { AuthBody, AuthSwitch, TextLink } from '@/components/Auth';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import Screen from '@/components/Screen';
import useSubmit from '@/hooks/use-submit';
import type { ScreenProps } from '@/types/navigation';
import { emailOrPhone } from '@/utils/schemas';
import { login } from '@/viewmodel/auth';
import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

const schema = yup.object({ email_whatsapp: emailOrPhone, password: yup.string().required('Indique a palavra-passe.') });

export default function Login({ navigation }: ScreenProps<'Login'>) {
  const { message, onSubmit } = useSubmit((v: { email_whatsapp: string; password: string }) => login(v.email_whatsapp, v.password));
  return (
    <Screen title="Entrar">
      <AuthBody text="Entre na sua conta para continuar.">
        <Formik initialValues={{ email_whatsapp: '', password: '' }} validationSchema={schema} onSubmit={onSubmit}>
          {({ handleSubmit, isSubmitting }) => (
            <View className="gap-[16pxh]">
              <Alert>{message}</Alert>
              <Field name="email_whatsapp" icon="user" label="Telemóvel ou email" placeholder="Ex.: 84 123 4567" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="username" />
              <View>
                <Field name="password" icon="lock" label="Palavra-passe" secure autoCapitalize="none" autoComplete="current-password" onSubmitEditing={() => handleSubmit()} />
                <TextLink className="self-end" title="Esqueci a palavra-passe" onPress={() => navigation.navigate('Recuperar')} />
              </View>
              <Button title="Entrar" loading={isSubmitting} onPress={handleSubmit} />
            </View>
          )}
        </Formik>
        <AuthSwitch question="Ainda não tem conta?" title="Criar conta" onPress={() => navigation.navigate('Registo')} />
      </AuthBody>
    </Screen>
  );
}
