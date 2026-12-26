import { BATIZADO_LABEL, ESTADO_CIVIL_LABEL, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL, SEXO_LABEL } from '@/model/user';
import React from 'react';
import { Choice, DateField, Field, SelectField } from './Field';

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Data de nascimento e sexo: obrigatórios para membros e tutelados. icons: campos com ícone (criar conta). */
export const NascimentoESexo = ({ icons }: { icons?: boolean }) => (
  <>
    <DateField name="data_nascimento" label="Data de nascimento" icon={icons ? 'calendar' : undefined} />
    <Choice name="sexo" label="Sexo" options={options(SEXO_LABEL)} />
  </>
);

export type CampoOpcional = 'morada' | 'estado_civil' | 'nivel_academico' | 'ocupacao' | 'area_atuacao' | 'batizado';

/** so: mostra apenas estes campos (ex.: criar conta mostra só um; os outros completam-se depois no perfil). */
export const CamposOpcionais = ({ icons, so }: { icons?: boolean; so?: CampoOpcional[] }) => {
  const ver = (c: CampoOpcional) => !so || so.includes(c);
  return (
    <>
      {ver('morada') && <Field name="morada" label="Bairro / morada (opcional)" icon={icons ? 'pin' : undefined} />}
      {ver('estado_civil') && <SelectField name="estado_civil" label="Estado civil (opcional)" options={options(ESTADO_CIVIL_LABEL)} clearLabel="Prefiro não dizer" icon={icons ? 'heart' : undefined} />}
      {ver('nivel_academico') && <SelectField name="nivel_academico" label="Nível académico (opcional)" options={options(NIVEL_ACADEMICO_LABEL)} clearLabel="Prefiro não dizer" icon={icons ? 'bulb' : undefined} />}
      {ver('ocupacao') && <SelectField name="ocupacao" label="Ocupação (opcional)" options={options(OCUPACAO_LABEL)} clearLabel="Prefiro não dizer" icon={icons ? 'user' : undefined} />}
      {ver('area_atuacao') && <Field name="area_atuacao" label="Área de actuação (opcional)" placeholder="Ex.: Contabilidade, saúde" maxLength={150} icon={icons ? 'grid' : undefined} />}
      {ver('batizado') && <SelectField name="batizado" label="É batizado(a)? (opcional)" options={options(BATIZADO_LABEL)} clearLabel="Prefiro não dizer" icon={icons ? 'check' : undefined} />}
    </>
  );
};
