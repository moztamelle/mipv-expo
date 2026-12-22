import { AuthBody } from '@/components/Auth';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import Screen from '@/components/Screen';
import useSubmit from '@/hooks/use-submit';
import type { ScreenProps } from '@/types/navigation';
import { password, repeatPassword } from '@/utils/schemas';
import { resetToTabs } from '@/routes/navigation-ref';
import { changePassword, resetPassword } from '@/viewmodel/auth';
import useAppInfo from '@/zustand/app-info';
import { showInfo } from '@/zustand/dialog';
import { Formik } from 'formik';
import React, { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import * as yup from 'yup';

const nova = { password, repetir: repeatPassword };

/** Depois do código de recuperação. */
export function NovaPalavraPasse() {
  const { message, onSubmit } = useSubmit((v: { password: string; repetir: string }) => resetPassword(v.password));
  return (
    <Screen title="Nova palavra-passe">
      <AuthBody text="Escolha uma nova palavra-passe. Depois entra logo na sua conta.">
      <Formik initialValues={{ password: '', repetir: '' }} validationSchema={yup.object(nova)} onSubmit={onSubmit}>
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Alert>{message}</Alert>
            <Field name="password" icon="lock" label="Nova palavra-passe" hint="Entre 6 e 24 caracteres." secure autoCapitalize="none" autoComplete="new-password" />
            <Field name="repetir" icon="lock" label="Repetir a palavra-passe" secure autoCapitalize="none" autoComplete="new-password" />
            <Button title="Guardar e entrar" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
      </AuthBody>
    </Screen>
  );
}

/** Com sessão. obrigatoria: entrou com uma palavra-passe temporária e só avança depois de a trocar. */
export function TrocarPalavraPasse({ route }: ScreenProps<'TrocarPalavraPasse'>) {
  const obrigatoria = route.params?.obrigatoria;
  const signOut = useAppInfo((s) => s.signOut);
  useEffect(() => {
    if (!obrigatoria) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [obrigatoria]);
  const { message, onSubmit } = useSubmit(async (v: { password_atual: string; password: string; repetir: string }) => {
    const error = await changePassword(v.password_atual, v.password);
    if (!error) void showInfo('Palavra-passe trocada', 'Use a nova palavra-passe da próxima vez que entrar.');
    return error;
  });
  return (
    <Screen title="Trocar palavra-passe" root={obrigatoria}>
      {obrigatoria && <Alert tone="info">Entrou com uma palavra-passe temporária. Escolha uma sua para continuar.</Alert>}
      <Formik
        initialValues={{ password_atual: '', password: '', repetir: '' }}
        validationSchema={yup.object({ password_atual: yup.string().required('Indique a palavra-passe actual.'), ...nova })}
        onSubmit={onSubmit}
      >
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Alert>{message}</Alert>
            <Field name="password_atual" label={obrigatoria ? 'Palavra-passe temporária' : 'Palavra-passe actual'} secure autoCapitalize="none" autoComplete="current-password" />
            <Field name="password" label="Nova palavra-passe" hint="Entre 6 e 24 caracteres." secure autoCapitalize="none" autoComplete="new-password" />
            <Field name="repetir" label="Repetir a nova palavra-passe" secure autoCapitalize="none" autoComplete="new-password" />
            <Button title="Guardar" loading={isSubmitting} onPress={handleSubmit} />
            {obrigatoria && <Button title="Sair" variant="ghost" onPress={() => void signOut().then(resetToTabs)} />}
          </View>
        )}
      </Formik>
    </Screen>
  );
}
