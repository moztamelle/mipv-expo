import { setApiHandlers } from '@/api/setup';
import Dialog from '@/components/Dialog';
import MembresiaPrompt from '@/components/MembresiaPrompt';
import { colors } from '@/constants/theme';
import { listenPush } from '@/services/push-open';
import type { RootStackParamList } from '@/types/navigation';
import { PostagemDetalhe, Postagens } from '@/view/postagens';
import Codigo from '@/view/auth/codigo';
import Login from '@/view/auth/login';
import { NovaPalavraPasse, TrocarPalavraPasse } from '@/view/auth/palavra-passe';
import Recuperar from '@/view/auth/recuperar';
import Registo from '@/view/auth/registo';
import EventoForm from '@/view/admin/evento-form';
import GerirEventos from '@/view/admin/eventos';
import { MembroForm, TuteladoForm } from '@/view/admin/membro-form';
import { GerirMembros, MembroView } from '@/view/admin/membros';
import EventoDetalheView from '@/view/eventos/detalhe';
import InscreverMembro from '@/view/eventos/inscrever-membro';
import Inscritos from '@/view/eventos/inscritos';
import MeusEventos from '@/view/eventos/meus';
import { Conteudo } from '@/view/multimedia';
import EditarPerfil from '@/view/perfil/editar';
import EliminarConta from '@/view/perfil/eliminar-conta';
import { ConvidarResponsavel, FamiliaView, TuteladoView } from '@/view/perfil/familia';
import ConfirmarMembresia from '@/view/perfil/membresia';
import DocumentoVisor from '@/view/perfil/documento-visor';
import { DocumentoForm, Documentos, DocumentoView } from '@/view/perfil/documentos';
import ServicoView from '@/view/perfil/servico';
import { Mensagens, NovaMensagem } from '@/view/perfil/mensagens';
import Notificacoes from '@/view/perfil/notificacoes';
import Preload from '@/view/preload';
import useAppInfo from '@/zustand/app-info';
import { showInfo } from '@/zustand/dialog';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MainTabs from './main-tabs';
import { navigationRef } from './navigation-ref';

const Stack = createNativeStackNavigator<RootStackParamList>();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.page } };

export default function RootRoutes() {
  const { refreshUnread, signOut } = useAppInfo();
  const expiring = useRef(false);

  useEffect(() => {
    setApiHandlers({
      unauthorized: () => {
        // Vários pedidos podem falhar ao mesmo tempo: avisa-se uma vez
        if (expiring.current) return;
        expiring.current = true;
        void signOut(false).then(() => {
          expiring.current = false;
          if (navigationRef.isReady()) navigationRef.reset({ index: 1, routes: [{ name: 'Tabs' }, { name: 'Login' }] });
          void showInfo('Entre outra vez', 'A sua sessão terminou.');
        });
      },
      passwordChange: () => {
        if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name !== 'TrocarPalavraPasse') navigationRef.navigate('TrocarPalavraPasse', { obrigatoria: true });
      },
    });
    // Ao voltar à app, o número do sino pode ter mudado
    const state = AppState.addEventListener('change', (s) => s === 'active' && void refreshUnread());
    return () => state.remove();
  }, [refreshUnread, signOut]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer ref={navigationRef} theme={theme} documentTitle={{ enabled: false }}>
        <Stack.Navigator initialRouteName="Preload" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="Preload" component={Preload} />
          <Stack.Screen name="Tabs" component={MainTabs} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Registo" component={Registo} />
          <Stack.Screen name="Recuperar" component={Recuperar} />
          <Stack.Screen name="Codigo" component={Codigo} />
          <Stack.Screen name="NovaPalavraPasse" component={NovaPalavraPasse} />
          <Stack.Screen name="TrocarPalavraPasse" component={TrocarPalavraPasse} options={({ route }) => ({ gestureEnabled: !route.params?.obrigatoria })} />
          <Stack.Screen name="Evento" component={EventoDetalheView} />
          <Stack.Screen name="MeusEventos" component={MeusEventos} />
          <Stack.Screen name="InscreverMembro" component={InscreverMembro} />
          <Stack.Screen name="Postagens" component={Postagens} />
          <Stack.Screen name="Postagem" component={PostagemDetalhe} />
          <Stack.Screen name="Conteudo" component={Conteudo} />
          <Stack.Screen name="EditarPerfil" component={EditarPerfil} />
          <Stack.Screen name="Familia" component={FamiliaView} />
          <Stack.Screen name="Tutelado" component={TuteladoView} />
          <Stack.Screen name="ConvidarResponsavel" component={ConvidarResponsavel} />
          <Stack.Screen name="ConfirmarMembresia" component={ConfirmarMembresia} />
          <Stack.Screen name="Servico" component={ServicoView} />
          <Stack.Screen name="Documentos" component={Documentos} />
          <Stack.Screen name="Documento" component={DocumentoView} />
          <Stack.Screen name="DocumentoVisor" component={DocumentoVisor} />
          <Stack.Screen name="DocumentoForm" component={DocumentoForm} />
          <Stack.Screen name="Mensagens" component={Mensagens} />
          <Stack.Screen name="NovaMensagem" component={NovaMensagem} />
          <Stack.Screen name="Notificacoes" component={Notificacoes} />
          <Stack.Screen name="EliminarConta" component={EliminarConta} />
          <Stack.Screen name="Inscritos" component={Inscritos} />
          <Stack.Screen name="GerirEventos" component={GerirEventos} />
          <Stack.Screen name="EventoForm" component={EventoForm} />
          <Stack.Screen name="GerirMembros" component={GerirMembros} />
          <Stack.Screen name="Membro" component={MembroView} />
          <Stack.Screen name="MembroForm" component={MembroForm} />
          <Stack.Screen name="TuteladoForm" component={TuteladoForm} />
        </Stack.Navigator>
      </NavigationContainer>
      <PushListener />
      <MembresiaPrompt />
      <Dialog />
    </SafeAreaProvider>
  );
}

/** Só começa a ouvir depois de a app abrir: o toque que a abriu precisa da navegação pronta. */
function PushListener() {
  const { user, refreshUnread } = useAppInfo();
  const ready = !!user;
  useEffect(() => (ready ? listenPush(() => void refreshUnread()) : undefined), [ready, refreshUnread]);
  return null;
}
