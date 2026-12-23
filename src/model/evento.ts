import type { Tone } from '@/constants/theme';

export type PublicoAlvo = 'TODOS' | 'JOVENS' | 'MULHERES' | 'HOMENS' | 'CRIANCAS' | 'CASAIS' | 'DEPARTAMENTO';
export type EventoEstado = 'RASCUNHO' | 'PUBLICADO' | 'CANCELADO' | 'CONCLUIDO';

export interface TuteladoRef {
  id: number;
  nome: string;
  idade?: number | null;
  observacoes?: string | null;
}

export interface Responsavel {
  id: number;
  nome: string;
  foto: string | null;
}

export interface Evento {
  id: number;
  titulo: string;
  descricao: string;
  inicio: string;
  fim: string | null;
  filial_id: number | null;
  filial: string | null;
  local: string;
  link_online: string | null;
  imagem: string | null;
  publico_alvo: PublicoAlvo;
  /** null só em eventos criados antes de o departamento ser obrigatório */
  departamento_id: number | null;
  departamento: string | null;
  vagas: number | null;
  prazo_inscricao: string | null;
  permite_tutelados: boolean;
  /** Só quem serve na igreja vê o evento e se inscreve. */
  apenas_servos: boolean;
  responsavel_contacto: string | null;
  estado: EventoEstado;
  ocupadas: number;
  interessados: number;
  vagas_restantes: number | null;
  lotado: boolean;
  inscricoes_abertas: boolean;
  responsaveis: Responsavel[];
}

export interface Inscrito {
  id: number;
  /** null: pessoa eliminada; a participação fica contada, sem nome. */
  pessoa_id: number | null;
  nome: string | null;
  /** false: foi eliminada antes do evento e só vão os tutelados. */
  titular_participa: boolean;
  telemovel: string | null;
  foto: string | null;
  filial: string | null;
  estado: 'PARTICIPA' | 'INTERESSADO' | 'LISTA_ESPERA';
  inscrito_por_nome: string | null;
  inscrito_por_outro: boolean;
  tem_conta: boolean;
  recebe_push: boolean;
  tutelados: (Omit<TuteladoRef, 'id' | 'nome'> & { id: number | null; nome: string | null })[];
  criado_em: string;
}

export const PUBLICO_LABEL: Record<PublicoAlvo, string> = {
  TODOS: 'Todos',
  JOVENS: 'Jovens',
  MULHERES: 'Mulheres',
  HOMENS: 'Homens',
  CRIANCAS: 'Crianças',
  CASAIS: 'Casais',
  DEPARTAMENTO: 'Só o departamento',
};

export const ESTADO_EVENTO_LABEL: Record<EventoEstado, string> = {
  RASCUNHO: 'Rascunho',
  PUBLICADO: 'Publicado',
  CANCELADO: 'Cancelado',
  CONCLUIDO: 'Concluído',
};

export const ESTADO_EVENTO_TONE: Record<EventoEstado, Tone> = {
  PUBLICADO: 'success',
  RASCUNHO: 'warning',
  CANCELADO: 'danger',
  CONCLUIDO: 'info',
};

/** A minha inscrição num evento. */
export interface Inscricao {
  id: number;
  estado: 'PARTICIPA' | 'INTERESSADO' | 'LISTA_ESPERA';
  /** false: a pessoa não vai, só os tutelados que inscreveu. */
  titular_participa: boolean;
  tutelados: { id: number; nome: string }[];
}

/** O estado da minha inscrição, como aparece na etiqueta; TUTELADOS: só vão os meus tutelados. */
export type EstadoInscricao = Inscricao['estado'] | 'TUTELADOS';
export const estadoInscricao = (estado: Inscricao['estado'] | null | undefined, titular = true): EstadoInscricao | undefined =>
  estado === 'PARTICIPA' && !titular ? 'TUTELADOS' : (estado ?? undefined);

export type EventoDetalhe = Evento & { minha_inscricao: Inscricao | null };
export type MeuEvento = Evento & { minha_inscricao_estado: Inscricao['estado']; titular_participa: boolean; tutelados: { id: number; nome: string }[] };
