import type { Tone } from '@/constants/theme';
import type { PublicoAlvo } from './evento';

/** Anúncio: só informativo, sem inscrições. */
export interface Anuncio {
  id: number;
  titulo: string;
  descricao: string;
  inicio: string | null;
  local: string | null;
  link_online: string | null;
  imagem: string | null;
  filial_id: number | null;
  filial: string | null;
  publico_alvo: PublicoAlvo;
  departamento_id: number;
  departamento: string;
  /** Último dia em que aparece na app ('AAAA-MM-DD'). */
  mostrar_ate: string;
  estado: 'RASCUNHO' | 'PUBLICADO' | 'CONCLUIDO';
  criado_em: string;
  /** O público-alvo já foi avisado (só acontece na primeira publicação). */
  avisado: boolean;
}

export const ESTADO_ANUNCIO: Record<Anuncio['estado'], { label: string; tone: Tone }> = {
  PUBLICADO: { label: 'Publicado', tone: 'success' },
  RASCUNHO: { label: 'Rascunho', tone: 'warning' },
  CONCLUIDO: { label: 'Terminado', tone: 'neutral' },
};
