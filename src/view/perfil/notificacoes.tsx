import { calcSize } from '@/utils/normalize';
import api from '@/api';
import Button from '@/components/Button';
import Card, { IconTile } from '@/components/Card';
import { Empty } from '@/components/Feedback';
import type { IconName } from '@/components/Icon';
import PagedList from '@/components/PagedList';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { colors, type Tone } from '@/constants/theme';
import { usePaged } from '@/hooks/use-paged';
import type { Notificacao } from '@/model/church';
import { openNotification } from '@/services/push-open';
import { formatDateTime } from '@/utils/format';
import useAppInfo from '@/zustand/app-info';
import React from 'react';
import { View } from 'react-native';

/** Cor e ícone de cada tipo de aviso (como no site). */
const LOOK: Record<string, { tone: Tone; icon: IconName }> = {
  SERVICO_DECIDIDO: { tone: 'success', icon: 'heart' },
  EVENTO_PUBLICADO: { tone: 'info', icon: 'calendar' },
  EVENTO_ALTERADO: { tone: 'warning', icon: 'calendar' },
  EVENTO_CANCELADO: { tone: 'danger', icon: 'calendar' },
  INSCRICAO: { tone: 'success', icon: 'calendar' },
  ANUNCIO: { tone: 'violet', icon: 'megaphone' },
  CONVITE_FAMILIA: { tone: 'violet', icon: 'users' },
  CONVITE_FAMILIA_RESPOSTA: { tone: 'violet', icon: 'users' },
  MEMBRESIA: { tone: 'success', icon: 'check' },
  MENSAGEM: { tone: 'info', icon: 'message' },
};

export default function Notificacoes() {
  const { refreshUnread, unread } = useAppInfo();
  const list = usePaged<Notificacao>('/api/notificacoes');
  const { setItems } = list;

  const open = (n: Notificacao) => {
    if (!n.lida) {
      setItems((all) => all.map((x) => (x.id === n.id ? { ...x, lida: true } : x)));
      void api.patch(`/api/notificacoes/${n.id}/lida`).then(refreshUnread);
    }
    openNotification(n.tipo, n.dados);
  };
  const readAll = async () => {
    const r = await api.patch('/api/notificacoes/lidas');
    if (r.ok) setItems((all) => all.map((x) => ({ ...x, lida: true })));
    void refreshUnread();
  };

  return (
    <Screen title="Notificações" plain footer={unread > 0 ? <Button title="Marcar todas como lidas" variant="light" onPress={() => void readAll()} /> : undefined}>
      <PagedList
        list={list}
        render={(n) => {
          const look = LOOK[n.tipo] ?? { tone: 'neutral' as const, icon: 'bell' as const };
          return (
            <Card onPress={() => open(n)} label={`${n.lida ? '' : 'Por ler: '}${n.titulo}`} style={n.lida ? undefined : { borderColor: colors.primary }}>
              <View className="flex-row gap-[12pxw]">
                <IconTile icon={look.icon} tone={look.tone} size={calcSize(42, 'w')} />
                <View className="flex-1 gap-[3pxh]">
                  <Txt variant={n.lida ? 'label' : 'strong'}>{n.titulo}</Txt>
                  <Txt variant="muted">{n.mensagem}</Txt>
                  <Txt variant="small">{formatDateTime(n.criado_em)}</Txt>
                </View>
                {!n.lida && <View className="rounded-full bg-danger w-[10pxw] h-[10pxw] mt-[6pxh]" />}
              </View>
            </Card>
          );
        }}
        empty={<Empty icon="bell" title="Não tem notificações." />}
      />
    </Screen>
  );
}
