import type { User } from '@/model/user';

/** Campos do perfil que contam para a percentagem de preenchimento. */
const CAMPOS: (keyof User)[] = [
  'foto', 'nome', 'data_nascimento', 'sexo', 'filial_id', 'telemovel', 'email',
  'morada', 'estado_civil', 'data_batismo', 'nivel_academico', 'ocupacao', 'area_atuacao',
];

/** Percentagem (0–100) de campos preenchidos. */
export function preenchimento(user: User) {
  const cheios = CAMPOS.filter((c) => String(user[c] ?? '').trim()).length;
  return Math.round((cheios / CAMPOS.length) * 100);
}
