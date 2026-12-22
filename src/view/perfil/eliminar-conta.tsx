import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { TextBox, Wrapper } from '@/components/Field';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import type { ScreenProps } from '@/types/navigation';
import { confirmAction, showInfo } from '@/zustand/dialog';
import React, { useState } from 'react';

/** O fiel pede; um administrador trata do pedido e elimina a conta de forma definitiva. */
export default function EliminarConta({ navigation }: ScreenProps<'EliminarConta'>) {
  const [motivo, setMotivo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    if (!(await confirmAction({ title: 'Pedir a eliminação da conta?', confirmLabel: 'Pedir eliminação', danger: true }))) return;
    setBusy(true);
    const r = await api.post('/api/user/eliminacao', { motivo: motivo.trim() || null });
    setBusy(false);
    if (!r.ok) return setError(errorMessage(r.error));
    navigation.goBack();
    void showInfo('Pedido enviado', 'A administração da igreja vai tratar dele. Até lá, pode continuar a usar a conta.');
  };
  return (
    <Screen title="Eliminar a minha conta">
      <Txt>O pedido segue para a administração da igreja. Quando for aceite, os seus dados são apagados para sempre: perfil, foto, inscrições, pedidos de serviço e notificações.</Txt>
      <Alert tone="warning">Depois de eliminada, a conta não se pode recuperar.</Alert>
      <Wrapper label="Motivo (opcional)">
        <TextBox accessibilityLabel="Motivo" value={motivo} onChangeText={setMotivo} multiline maxLength={1000} />
      </Wrapper>
      <Alert>{error}</Alert>
      <Button title="Pedir eliminação da conta" variant="danger" loading={busy} onPress={() => void submit()} />
    </Screen>
  );
}
