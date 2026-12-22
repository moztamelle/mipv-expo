// Separado de push.ts: a sessão (zustand/app-info) usa push.ts, e este ficheiro usa a sessão através da membresia.
import { navigationRef } from '@/routes/navigation-ref';
import { useMembresia } from '@/zustand/membresia';
import { disponivel, notifications } from './push';

export interface PushData {
  tipo?: string;
  evento_id?: string;
  postagem_id?: string;
}

/** Ecrã que cada aviso abre, no sino e no push. Devolve false se não houver nenhum. */
export const openNotification = (tipo: string | undefined, dados: PushData | null | undefined): boolean => {
  if (!navigationRef.isReady()) return false;
  if (dados?.postagem_id) navigationRef.navigate('Postagem', { id: Number(dados.postagem_id) });
  else if (dados?.evento_id) navigationRef.navigate('Evento', { id: Number(dados.evento_id) });
  else if (tipo?.startsWith('CONVITE_FAMILIA')) navigationRef.navigate('Familia');
  else if (tipo === 'MEMBRESIA') void useMembresia.getState().check(true);
  else if (tipo === 'SERVICO_DECIDIDO') navigationRef.navigate('Servico');
  else return false;
  return true;
};

/** Mostra os avisos com a app aberta e abre o ecrã certo ao tocar. */
export const listenPush = (onReceive: () => void) => {
  if (!disponivel) return () => {};
  const N = notifications();
  N.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  const openTapped = (r: import('expo-notifications').NotificationResponse | null) => {
    const dados = r?.notification.request.content.data as PushData | undefined;
    if (dados) openNotification(dados.tipo, dados);
  };
  // App fechada: foi aberta por este toque
  openTapped(N.getLastNotificationResponse());
  const received = N.addNotificationReceivedListener(onReceive);
  const tapped = N.addNotificationResponseReceivedListener(openTapped);
  return () => {
    received.remove();
    tapped.remove();
  };
};
