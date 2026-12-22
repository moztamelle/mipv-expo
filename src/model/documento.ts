import type { Tone } from '@/constants/theme';

export type FormatoDocumento = 'IMAGEM' | 'PDF' | 'WORD' | 'EXCEL';

export interface TipoDocumento {
  id: number;
  nome: string;
  total: number;
}

export interface Documento {
  id: number;
  nome: string;
  descricao: string;
  notas: string | null;
  data_expediente: string;
  tipo_id: number;
  tipo: string;
  situacao: 'PENDENTE' | 'ACEITE';
  estado: 'ATIVO' | 'DESCARTADO';
  formato: FormatoDocumento;
  ficheiro_nome: string;
  tamanho: number;
  submetido_em: string;
  /** null: a pessoa foi eliminada. */
  submetido_por: number | null;
  submetido_por_nome: string | null;
  submetido_por_foto: string | null;
}

export const FORMATO: Record<FormatoDocumento, { label: string; tone: Tone }> = {
  PDF: { label: 'PDF', tone: 'danger' },
  WORD: { label: 'Word', tone: 'info' },
  EXCEL: { label: 'Excel', tone: 'success' },
  IMAGEM: { label: 'Imagem', tone: 'violet' },
};

export const TAMANHO_MAX = 20 * 1024 * 1024;

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;

/** Um só selo: descartado, pendente ou aceite. */
export const situacaoDe = (d: Documento): { label: string; tone: Tone } =>
  d.estado === 'DESCARTADO' ? { label: 'Descartado', tone: 'neutral' } : d.situacao === 'ACEITE' ? { label: 'Aceite', tone: 'success' } : { label: 'Pendente', tone: 'warning' };

/** Só se edita enquanto está pendente: quem o submeteu ou um administrador. */
export const podeEditar = (d: Documento, user: { id: number; papel: string } | null | undefined) =>
  !!user && d.estado === 'ATIVO' && d.situacao === 'PENDENTE' && (user.papel === 'ADMIN' || d.submetido_por === user.id);

export type AccaoDocumento = 'ACEITAR' | 'DEIXAR_PENDENTE' | 'DESCARTAR' | 'REATIVAR';

/** O que um administrador pode fazer ao documento, conforme o estado. */
export const accoesDe = (d: Documento): AccaoDocumento[] =>
  d.estado === 'DESCARTADO' ? ['REATIVAR'] : [d.situacao === 'ACEITE' ? 'DEIXAR_PENDENTE' : 'ACEITAR', 'DESCARTAR'];

export const ACCAO: Record<AccaoDocumento, { label: string; pergunta: string; texto: string; feito: string }> = {
  ACEITAR: { label: 'Aceitar', pergunta: 'Aceitar documento?', texto: 'Depois de aceite, já não pode ser editado, a não ser que um administrador o deixe pendente.', feito: 'Documento aceite' },
  DEIXAR_PENDENTE: { label: 'Deixar pendente', pergunta: 'Deixar documento pendente?', texto: 'Quem o submeteu volta a poder editá-lo e trocar o ficheiro.', feito: 'Documento pendente' },
  DESCARTAR: { label: 'Descartar', pergunta: 'Descartar documento?', texto: 'Deixa de aparecer na lista, mas não é apagado: fica em “Descartados” e pode ser reactivado.', feito: 'Documento descartado' },
  REATIVAR: { label: 'Reactivar', pergunta: 'Reactivar documento?', texto: 'Volta à lista na situação em que estava.', feito: 'Documento reactivado' },
};

export const VER = [
  { value: '', label: 'Todos os activos' },
  { value: 'PENDENTE', label: 'Pendentes' },
  { value: 'ACEITE', label: 'Aceites' },
  { value: 'DESCARTADO', label: 'Descartados' },
];
