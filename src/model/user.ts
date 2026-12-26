export type Sexo = 'M' | 'F';
export type EstadoCivil = 'SOLTEIRO' | 'CASADO' | 'UNIAO_DE_FACTO' | 'DIVORCIADO' | 'VIUVO';
export type NivelAcademico =
  | 'SEM_ESCOLARIDADE' | 'PRIMARIO' | 'BASICO' | 'MEDIO' | 'TECNICO'
  | 'BACHARELATO' | 'LICENCIATURA' | 'POS_GRADUACAO' | 'MESTRADO' | 'DOUTORAMENTO';
export type Ocupacao = 'ESTUDANTE' | 'PROCURA_EMPREGO' | 'EMPREENDEDOR' | 'COLABORADOR' | 'COLABORADOR_EMPREENDEDOR';

export interface Servico {
  id: number;
  departamento_id: number;
  departamento: string;
  departamento_tipo?: import('./church').TipoEstrutura;
  estado: 'PENDENTE' | 'VALIDADO' | 'REJEITADO' | 'TERMINADO';
  nota?: string | null;
  pedido_em: string;
  decidido_em?: string | null;
}

export interface Pessoa {
  id: number;
  filial_id: number | null;
  filial?: string | null;
  nome: string;
  sexo: Sexo | null;
  data_nascimento: string | null;
  telemovel: string | null;
  email: string | null;
  morada: string | null;
  estado_civil: EstadoCivil | null;
  /** true: batizado(a); false: não; null: não indicado */
  batizado: boolean | null;
  /** Formação e trabalho: só dos membros. */
  nivel_academico: NivelAcademico | null;
  ocupacao: Ocupacao | null;
  area_atuacao: string | null;
  foto: string | null;
  observacoes: string | null;
  tipo: 'MEMBRO' | 'DEPENDENTE';
  estado: 'ATIVO' | 'INATIVO';
  /** Confirmou a última Prova de Membresia. */
  membresia: boolean;
  idade: number | null;
}

/** O utilizador com sessão (perfil devolvido pela API). */
export interface User extends Pessoa {
  login: string;
  papel: 'FIEL' | 'ADMIN';
  deve_trocar_senha: boolean;
  e_servo: boolean;
  servicos: Servico[];
  token?: string;
}

/** Uma linha da lista de membros (administração). */
export interface MembroLista extends Pessoa {
  login: string | null;
  papel: 'FIEL' | 'ADMIN' | null;
  tem_conta: boolean;
  /** Nomes de quem responde por um tutelado. */
  responsaveis_nomes: string | null;
}

export interface MembroDetalhe extends MembroLista {
  tutelados: Pick<Pessoa, 'id' | 'nome' | 'foto' | 'sexo' | 'data_nascimento'>[];
  responsaveis: { id: number; nome: string; foto: string | null; telemovel: string | null; confirmada: boolean }[];
  servicos: Servico[];
}

export const SEXO_LABEL: Record<Sexo, string> = { M: 'Masculino', F: 'Feminino' };

export const ESTADO_CIVIL_LABEL: Record<EstadoCivil, string> = {
  SOLTEIRO: 'Solteiro(a)',
  CASADO: 'Casado(a)',
  UNIAO_DE_FACTO: 'União de facto',
  DIVORCIADO: 'Divorciado(a)',
  VIUVO: 'Viúvo(a)',
};

export const NIVEL_ACADEMICO_LABEL: Record<NivelAcademico, string> = {
  SEM_ESCOLARIDADE: 'Sem escolaridade',
  PRIMARIO: 'Ensino primário',
  BASICO: 'Ensino básico (10.ª classe)',
  MEDIO: 'Ensino médio (12.ª classe)',
  TECNICO: 'Ensino técnico-profissional',
  BACHARELATO: 'Bacharelato',
  LICENCIATURA: 'Licenciatura',
  POS_GRADUACAO: 'Pós-graduação',
  MESTRADO: 'Mestrado',
  DOUTORAMENTO: 'Doutoramento (PhD)',
};

export const OCUPACAO_LABEL: Record<Ocupacao, string> = {
  ESTUDANTE: 'Estudante',
  PROCURA_EMPREGO: 'À procura de emprego',
  EMPREENDEDOR: 'Empreendedor(a)',
  COLABORADOR: 'Colaborador(a)',
  COLABORADOR_EMPREENDEDOR: 'Colaborador(a) e empreendedor(a)',
};

export const SERVICO_ESTADO: Record<Servico['estado'], { label: string; tone: 'warning' | 'success' | 'danger' | 'neutral' }> = {
  PENDENTE: { label: 'Pendente de validação', tone: 'warning' },
  VALIDADO: { label: 'Validado', tone: 'success' },
  REJEITADO: { label: 'Não confirmado', tone: 'danger' },
  TERMINADO: { label: 'Terminado', tone: 'neutral' },
};

/** Batizado: opções do campo (vazio = não indicado) e conversões. */
export const BATIZADO_LABEL: Record<string, string> = { SIM: 'Sim', NAO: 'Não' };
export const batizadoValor = (b: boolean | null | undefined) => (b === true ? 'SIM' : b === false ? 'NAO' : '');
export const batizadoTexto = (b: boolean | null | undefined) => (b === true ? 'Sim' : b === false ? 'Não' : null);

