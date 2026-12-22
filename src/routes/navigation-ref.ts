import type { RootStackParamList } from '@/types/navigation';
import { CommonActions, createNavigationContainerRef } from '@react-navigation/native';

/** Navegação fora dos ecrãs (sessão expirada, toque numa notificação). */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const CONTA = ['Login', 'Registo', 'Recuperar', 'Codigo', 'NovaPalavraPasse', 'TrocarPalavraPasse'];

/** Fecha os ecrãs de entrar/criar conta e volta ao ecrã onde a pessoa estava (ex.: o evento). */
export const leaveAuth = () =>
  navigationRef.dispatch((state) => {
    const routes = state.routes.filter((r) => !CONTA.includes(r.name));
    if (!routes.length) return CommonActions.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    return CommonActions.reset({ ...state, routes, index: routes.length - 1 } as never);
  });

export const resetToTabs = () => navigationRef.reset({ index: 0, routes: [{ name: 'Tabs' }] });
