import { calcSize } from '@/utils/normalize';
import { errorMessage } from '@/api/api-response-status';
import { AuthBody, TextLink } from '@/components/Auth';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { TextBox, Wrapper } from '@/components/Field';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { confirmCode, resendCode } from '@/viewmodel/auth';
import useAuthFlow from '@/zustand/auth-flow';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

const ESPERA = 60;

/** Código de 6 dígitos, no registo e na recuperação da palavra-passe. */
export default function Codigo() {
  const { login, canal } = useAuthFlow();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null);
  const [wait, setWait] = useState(ESPERA);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const confirm = async (value: string) => {
    setBusy(true);
    setNotice(null);
    const error = await confirmCode(value);
    setBusy(false);
    if (error) {
      setCode('');
      setNotice({ tone: 'danger', text: errorMessage(error) });
    }
  };

  const resend = async () => {
    const error = await resendCode();
    setNotice(error ? { tone: 'danger', text: error } : { tone: 'success', text: 'Enviámos o código outra vez.' });
    if (!error) setWait(ESPERA);
  };

  return (
    <Screen title="Confirmar código">
      <AuthBody
        small
        text={
          <>
            Enviámos um código de 6 dígitos por {canal === 'EMAIL' ? 'email' : 'WhatsApp'} para <Txt variant="strong">{login}</Txt>. Vale 10 minutos.
          </>
        }
      >
      <View className="gap-[16pxh]">
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <Wrapper label="Código">
        <TextBox className="text-[26pxw] text-center"
          accessibilityLabel="Código"
          value={code}
          onChangeText={(v) => {
            const next = v.replace(/\D/g, '').slice(0, 6);
            setCode(next);
            if (next.length === 6 && !busy) void confirm(next);
          }}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
          autoFocus
          style={{ letterSpacing: calcSize(10, 'w'), fontFamily: 'Inter_700Bold' }}
        />
      </Wrapper>
      <Button title="Confirmar" loading={busy} disabled={code.length < 6} onPress={() => void confirm(code)} />
      </View>
      <View className="flex-row flex-wrap items-center justify-center gap-[6pxw]">
        <Txt variant="muted">Não recebeu?</Txt>
        <TextLink title={wait > 0 ? `Reenviar em ${wait}s` : 'Reenviar código'} disabled={wait > 0} onPress={() => void resend()} />
      </View>
      </AuthBody>
    </Screen>
  );
}
