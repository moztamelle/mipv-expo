import { AuthBody, AuthSwitch } from '@/components/Auth';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import Screen from '@/components/Screen';
import useSubmit from '@/hooks/use-submit';
import type { ScreenProps } from '@/types/navigation';
import { emailOrPhone } from '@/utils/schemas';
import { recover } from '@/viewmodel/auth';
import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

export default function Recuperar({ navigation }: ScreenProps<'Recuperar'>) {
  const { message, onSubmit } = useSubmit((v: { email_whatsapp: string }) => recover(v.email_whatsapp));
  return (
    <Screen title="Recuperar palavra-passe">
      <AuthBody text="Escreva o telemóvel ou o email da sua conta. Enviamos um código para definir uma nova palavra-passe.">
      <Formik initialValues={{ email_whatsapp: '' }} validationSchema={yup.object({ email_whatsapp: emailOrPhone })} onSubmit={onSubmit}>
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Alert>{message}</Alert>
            <Field name="email_whatsapp" icon="user" label="Telemóvel ou email" placeholder="Ex.: 84 123 4567" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="username" />
            <Button title="Enviar código" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
      <AuthSwitch question="Lembrou-se?" title="Entrar" onPress={() => navigation.navigate('Login')} />
      </AuthBody>
    </Screen>
  );
}
