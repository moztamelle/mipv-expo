import api from '@/api';
import { batizadoValor } from '@/model/user';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { Alert } from '@/components/Feedback';
import { Field, SelectField } from '@/components/Field';
import { CamposOpcionais, NascimentoESexo } from '@/components/PessoaFields';
import PhotoEditor from '@/components/PhotoEditor';
import Screen from '@/components/Screen';
import { useFiliais } from '@/hooks/use-reference';
import useSubmit from '@/hooks/use-submit';
import type { User } from '@/model/user';
import type { ScreenProps } from '@/types/navigation';
import { emptyToNull, fullName, nascimentoESexo, optionalEmail, optionalPhone } from '@/utils/schemas';
import useAppInfo from '@/zustand/app-info';
import { Formik } from 'formik';
import React from 'react';
import { View } from 'react-native';
import * as yup from 'yup';

const schema = yup.object({ name: fullName, ...nascimentoESexo, telemovel: optionalPhone, email: optionalEmail });

type Values = Record<'name' | 'data_nascimento' | 'sexo' | 'filial_id' | 'telemovel' | 'email' | 'morada' | 'estado_civil' | 'batizado' | 'nivel_academico' | 'ocupacao' | 'area_atuacao', string>;

export default function EditarPerfil({ navigation }: ScreenProps<'EditarPerfil'>) {
  const { user, setUser } = useAppInfo();
  const filiais = useFiliais();
  const { message, onSubmit } = useSubmit(async (values: Values) => {
    const r = await api.post<User>('/api/user/update', emptyToNull(values));
    if (!r.ok) return r.error;
    setUser(r.data);
    navigation.goBack();
    return null;
  });
  if (!user) return null;
  const porEmail = user.login.includes('@');
  return (
    <Screen area="familia" title="Os meus dados">
      <Card>
        <PhotoEditor name={user.nome} photo={user.foto} path="/api/user/foto" onChange={(foto) => setUser({ ...user, foto })} />
      </Card>
      <Formik
        initialValues={{
          name: user.nome,
          data_nascimento: user.data_nascimento ?? '',
          sexo: user.sexo ?? '',
          filial_id: user.filial_id ? String(user.filial_id) : '',
          telemovel: user.telemovel ?? '',
          email: user.email ?? '',
          morada: user.morada ?? '',
          estado_civil: user.estado_civil ?? '',
          batizado: batizadoValor(user.batizado),
          nivel_academico: user.nivel_academico ?? '',
          ocupacao: user.ocupacao ?? '',
          area_atuacao: user.area_atuacao ?? '',
        }}
        validationSchema={schema}
        onSubmit={onSubmit}
      >
        {({ handleSubmit, isSubmitting }) => (
          <View className="gap-[16pxh]">
            <Field name="name" label="Nome completo" autoCapitalize="words" />
            <NascimentoESexo />
            <SelectField name="filial_id" label="Filial" hint="Os seus tutelados passam para a mesma filial." options={filiais.map((f) => ({ value: String(f.id), label: f.nome }))} />
            <Field name="telemovel" label={porEmail ? 'Telemóvel (opcional)' : 'Telemóvel'} keyboardType="phone-pad" editable={porEmail} hint={porEmail ? undefined : 'É com este número que entra: não se altera aqui.'} style={porEmail ? undefined : { color: '#5b6078' }} />
            <Field name="email" label={porEmail ? 'Email' : 'Email (opcional)'} keyboardType="email-address" autoCapitalize="none" editable={!porEmail} hint={porEmail ? 'É com este email que entra: não se altera aqui.' : undefined} style={porEmail ? { color: '#5b6078' } : undefined} />
            <CamposOpcionais />
            <Alert>{message}</Alert>
            <Button title="Guardar" loading={isSubmitting} onPress={handleSubmit} />
          </View>
        )}
      </Formik>
    </Screen>
  );
}
