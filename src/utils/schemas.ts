import { isValidPhoneNumber } from 'libphonenumber-js';
import * as yup from 'yup';
import { todayInput } from './format';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email ou número moçambicano (sem indicativo vale +258), como na API. */
const isEmailOrPhone = (value?: string) => {
  const v = (value ?? '').trim();
  return EMAIL.test(v) || isValidPhoneNumber(v, 'MZ');
};

export const emailOrPhone = yup
  .string()
  .required('Indique o número de telemóvel (WhatsApp) ou o email.')
  .test('email_whatsapp', 'Indique um email ou um número de telemóvel válido.', isEmailOrPhone);

export const password = yup
  .string()
  .trim()
  .required('Indique a palavra-passe.')
  .min(6, 'A palavra-passe deve ter pelo menos 6 caracteres.')
  .max(24, 'A palavra-passe pode ter no máximo 24 caracteres.');

export const repeatPassword = yup
  .string()
  .trim()
  .required('Repita a palavra-passe.')
  .oneOf([yup.ref('password')], 'As palavras-passe não são iguais.');

export const fullName = yup
  .string()
  .trim()
  .required('Indique o nome completo.')
  .matches(/^\S+\s+\S+/, 'Indique pelo menos dois nomes.');

/** Data que existe mesmo: o JavaScript aceitaria 31 de Fevereiro, passando-a para Março. */
const date = (value?: string | null) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const real = new Date(y, m - 1, d);
  return y > 1900 && real.getMonth() === m - 1 && real.getDate() === d;
};

export const optionalDate = yup
  .string()
  .nullable()
  .test('data', 'Escreva uma data válida, assim: 31/12/1990.', date)
  .test('passado', 'A data não pode ser no futuro.', (v) => !v || !date(v) || v <= todayInput());

/** Data e hora de um evento ('AAAA-MM-DDTHH:mm'). */
export const optionalDateTime = yup.string().test('data-hora', 'Escreva a data e a hora, assim: 24/12/2026 e 18:30.', (v) => {
  if (!v) return true;
  const [dia, hora] = v.split('T');
  return date(dia) && !!dia && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora ?? '');
});

/** Obrigatórios para toda a gente, membros e tutelados. */
export const nascimentoESexo = {
  data_nascimento: optionalDate.required('Indique a data de nascimento.'),
  sexo: yup.string().nullable().required('Escolha o sexo.'),
};

export const optionalPhone = yup.string().test('telemovel', 'O número de telemóvel não é válido.', (v) => !v || isValidPhoneNumber(v, 'MZ'));
export const optionalEmail = yup.string().test('email', 'O email não é válido.', (v) => !v || EMAIL.test(v.trim()));

/** Campos vazios seguem como null. */
export const emptyToNull = <T extends object>(values: T) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() || null : v]));
