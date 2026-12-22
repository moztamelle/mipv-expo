import { create } from 'zustand';

/** O que passa entre os ecrãs de criar conta e de recuperar a palavra-passe (só em memória). */
interface AuthFlow {
  tipo: 'CREATION' | 'RECOVER';
  login: string;
  canal: 'WHATSAPP' | 'EMAIL';
  /** O resto do código: junta-se aos 6 dígitos que a pessoa recebe. */
  hash: string;
  codigo: string;
  /** No registo, para entrar logo depois de confirmar. */
  password: string;
  set: (values: Partial<Omit<AuthFlow, 'set'>>) => void;
}

const useAuthFlow = create<AuthFlow>((set) => ({
  tipo: 'CREATION',
  login: '',
  canal: 'WHATSAPP',
  hash: '',
  codigo: '',
  password: '',
  set,
}));

export default useAuthFlow;
