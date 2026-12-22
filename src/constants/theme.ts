import config from '@tailwind';

/** As cores do Tailwind, para onde não há className (ícones, navegação, spinners). */
export const colors = config.theme.colors as Record<
  'primary' | 'primary-hover' | 'primary-soft' | 'accent' | 'ink' | 'muted' | 'border' | 'field' | 'page' | 'success' | 'danger' | 'white',
  string
>;

export type Tone = 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'violet';

/** Cores de estado: texto e ícone, fundo e ponto. */
export const TONES: Record<Tone, { text: string; soft: string; dot: string }> = {
  primary: { text: '#1f2352', soft: '#eceefa', dot: '#1f2352' },
  neutral: { text: '#475069', soft: '#eef0f6', dot: '#8a92a8' },
  success: { text: '#166534', soft: '#dff7e8', dot: '#22a55b' },
  warning: { text: '#8a4a06', soft: '#fef0cd', dot: '#e59a0c' },
  danger: { text: '#b01c1c', soft: '#fde6e6', dot: '#e04343' },
  info: { text: '#1b4fc4', soft: '#e1ebfe', dot: '#3b7bf0' },
  violet: { text: '#6429cc', soft: '#eee8fe', dot: '#8b5cf6' },
};

/** Cada área tem uma cor, usada só nos ícones. Cabeçalhos e botões são sempre azuis, brancos ou dourados. */
export const AREAS = {
  igreja: { icon: '#1f2352', soft: '#eceefa' },
  eventos: { icon: '#0f7f70', soft: '#ddf3ee' },
  multimedia: { icon: '#b02d58', soft: '#fbe6ec' },
  postagens: { icon: '#a96208', soft: '#fdefd3' },
  familia: { icon: '#6a40c9', soft: '#eee8fd' },
  mensagens: { icon: '#1f5bd1', soft: '#e1ebfe' },
  servico: { icon: '#cf3347', soft: '#fde7e6' },
} as const;
export type Area = keyof typeof AREAS;

export const FONT = { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' } as const;

export const IGREJA = 'Ministério Internacional Palavra de Vida';
