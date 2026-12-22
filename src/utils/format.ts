const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Datas só com dia ('AAAA-MM-DD'), sem mudanças de fuso. */
const parseDay = (value: string) => {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const formatDay = (value?: string | null) => {
  if (!value) return '';
  const d = value.length === 10 ? parseDay(value) : new Date(value);
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
};

/** Idade por extenso; para bebés, em dias ou meses ('12 dias', '8 meses', '5 anos'). */
export const ageText = (birth: string) => {
  const from = parseDay(birth);
  const now = new Date();
  const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth() - (now.getDate() < from.getDate() ? 1 : 0);
  const text = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (months >= 24) return text(Math.floor(months / 12), 'ano', 'anos');
  if (months >= 1) return text(months, 'mês', 'meses');
  const days = Math.floor((now.getTime() - from.getTime()) / 86_400_000);
  return days < 1 ? 'nasceu hoje' : text(days, 'dia', 'dias');
};

/** Hoje, para o limite dos campos de data ('AAAA-MM-DD'). */
export const todayInput = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDateTime = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}h${pad(d.getMinutes())}`;
};

/** Valor para DateTimeField, na hora do telemóvel. */
export const toDateTimeInput = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatTime = (value: string) => {
  const d = new Date(value);
  return `${pad(d.getHours())}h${pad(d.getMinutes())}`;
};


export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** 'Domingo, 20 dez 2026, 09h00' e, se houver fim, até quando. */
export const formatPeriod = (inicio: string, fim?: string | null) => {
  const from = new Date(inicio);
  const text = `${cap(DIAS[from.getDay()])}, ${formatDateTime(inicio)}`;
  if (!fim) return text;
  return new Date(fim).toDateString() === from.toDateString() ? `${text} – ${formatTime(fim)}` : `${text} até ${formatDateTime(fim)}`;
};

/** Dia e mês, para o quadrado da data nos cartões. */
export const dayAndMonth = (value: string) => {
  const d = new Date(value);
  return { day: String(d.getDate()), month: MESES[d.getMonth()] };
};
