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
  anuncios?: number;
  conteudos?: number;
}

export interface Departamento {
  id: number;
  nome: string;
  descricao: string | null;
  responsavel_id: number | null;
  responsavel: string | null;
  estado: 'ATIVO' | 'INATIVO';
  servos: number;
  /** Só na lista de administração (?todos=1) */
  pedidos?: number;
  eventos?: number;
  anuncios?: number;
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
