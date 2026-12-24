export interface Filial {
  id: number;
  nome: string;
  morada: string | null;
  cidade: string | null;
  contacto: string | null;
  responsavel: string | null;
  e_sede: boolean;
  estado: 'ATIVA' | 'INATIVA';
  membros: number;
  /** Só na lista de administração: tudo o que está ligado à filial (pessoas inclui tutelados e inactivos). */
  pessoas?: number;
  eventos?: number;
  conteudos?: number;
}

/** Departamentos, ministérios e órgãos vivem na mesma tabela: só muda o tipo. */
export type TipoEstrutura = 'DEPARTAMENTO' | 'MINISTERIO' | 'ORGAO';
export const TIPOS_ESTRUTURA: { value: TipoEstrutura; um: string; varios: string }[] = [
  { value: 'DEPARTAMENTO', um: 'Departamento', varios: 'Departamentos' },
  { value: 'MINISTERIO', um: 'Ministério', varios: 'Ministérios' },
  { value: 'ORGAO', um: 'Órgão', varios: 'Órgãos' },
];
/** "Departamento", "Ministério" ou "Órgão". */
export const nomeTipo = (tipo?: TipoEstrutura) => TIPOS_ESTRUTURA.find((t) => t.value === tipo)?.um ?? 'Departamento';
/** Agrupa por tipo, pela ordem Departamentos, Ministérios, Órgãos (só os grupos com itens). */
export const porTipo = <T extends { tipo?: TipoEstrutura }>(lista: T[]) =>
  TIPOS_ESTRUTURA.map((t) => ({ ...t, itens: lista.filter((d) => (d.tipo ?? 'DEPARTAMENTO') === t.value) })).filter((g) => g.itens.length);
/** Nome com o tipo quando não é departamento: "Louvor" ou "Jovens · Ministério". */
export const nomeComTipo = (d: { nome: string; tipo?: TipoEstrutura }) => (d.tipo && d.tipo !== 'DEPARTAMENTO' ? `${d.nome} · ${nomeTipo(d.tipo)}` : d.nome);

export interface Departamento {
  id: number;
  nome: string;
  tipo: TipoEstrutura;
  descricao: string | null;
  responsavel_id: number | null;
  responsavel: string | null;
  estado: 'ATIVO' | 'INATIVO';
  servos: number;
  /** Só na lista de administração (?todos=1) */
  pedidos?: number;
  eventos?: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: { currentPage: number; totalPages: number; total: number };
}

export interface Notificacao {
  id: number;
  tipo: string;
  titulo: string;
  mensagem: string;
  dados: Record<string, string> | null;
  lida: boolean;
  criado_em: string;
}
