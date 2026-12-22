import type { Pessoa } from './user';

export interface Tutelado extends Pessoa {
  maior_de_idade: boolean;
  responsaveis: { id: number; nome: string; confirmada: boolean }[] | null;
}

export interface Familia {
  tutelados: Tutelado[];
  convites_recebidos: { id: number; dependente_id: number; tutelado: string; convidado_por_nome: string | null }[];
  convites_enviados: { id: number; dependente_id: number; tutelado: string; responsavel: string }[];
}
