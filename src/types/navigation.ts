import type { Tutelado } from '@/model/familia';
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type TabParamList = { Inicio: undefined; Eventos: undefined; Multimedia: undefined; Perfil: undefined };

export type RootStackParamList = {
  Preload: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  // Conta
  Login: undefined;
  Registo: undefined;
  Recuperar: undefined;
  Codigo: undefined;
  NovaPalavraPasse: undefined;
  TrocarPalavraPasse: { obrigatoria?: boolean } | undefined;
  // Conteúdos
  Evento: { id: number };
  MeusEventos: undefined;
  Inscritos: { id: number };
  InscreverMembro: { id: number; titulo: string; permiteTutelados: boolean };
  Postagens: undefined;
  Postagem: { id: number };
  Conteudo: { id: number };
  // Perfil
  EditarPerfil: undefined;
  Familia: undefined;
  Tutelado: { tutelado?: Tutelado } | undefined;
  ConvidarResponsavel: { id: number; nome: string };
  ConfirmarMembresia: undefined;
  Servico: undefined;
  Documentos: undefined;
  Documento: { id: number };
  DocumentoVisor: { id: number; nome: string };
  DocumentoForm: { id?: number } | undefined;
  Mensagens: undefined;
  NovaMensagem: undefined;
  Notificacoes: undefined;
  EliminarConta: undefined;
  // Administração
  GerirEventos: undefined;
  /** erro: o evento foi criado, mas faltou um passo (cartaz ou publicação). */
  EventoForm: { id?: number; erro?: string } | undefined;
  GerirMembros: undefined;
  Membro: { id: number };
  MembroForm: { id?: number } | undefined;
  /** membro: de quem é o tutelado novo. */
  TuteladoForm: { id?: number; membro?: { id: number; nome: string } };
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
