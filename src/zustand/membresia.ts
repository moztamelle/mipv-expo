import api from '@/api';
import useAppInfo from '@/zustand/app-info';
import { create } from 'zustand';

export interface PedidoMembresia {
  pedir: boolean;
  prazo: string | null;
  confirmada: boolean;
  /** Tutelados por confirmar. outros: têm outro responsável, por isso "Não" não os apaga. */
  tutelados: { id: number; nome: string; foto: string | null; outros: boolean }[];
}

/** Depois de "Agora não", volta a perguntar quando a app for reaberta, ou ao fim deste tempo com ela aberta. */
const ESPERA = 12 * 3600_000;

interface Membresia {
  /** O pedido aberto no ecrã. */
  pedido: PedidoMembresia | null;
  /** Há uma resposta em falta, mesmo depois de "Agora não": mostra o aviso no Início. */
  pendente: PedidoMembresia | null;
  adiadoEm: number;
  /** Vê se há um pedido por responder. force: a pessoa tocou no aviso, por isso não se espera. */
  check: (force?: boolean) => Promise<void>;
  adiar: () => void;
  limpar: () => void;
}

export const useMembresia = create<Membresia>((set, get) => ({
  pedido: null,
  pendente: null,
  adiadoEm: 0,
  check: async (force) => {
    const user = useAppInfo.getState().user;
    if (!user || user.deve_trocar_senha || get().pedido) return;
    const r = await api.get<PedidoMembresia>('/api/membresia');
    // Enquanto se esperava, a pessoa pode ter saído da conta
    if (!r.ok || useAppInfo.getState().user?.id !== user.id) return;
    const pendente = r.data.pedir ? r.data : null;
    const abrir = pendente && (force || Date.now() - get().adiadoEm >= ESPERA);
    set({ pendente, ...(abrir ? { pedido: pendente } : {}) });
  },
  adiar: () => set({ pedido: null, adiadoEm: Date.now() }),
  limpar: () => set({ pedido: null, pendente: null, adiadoEm: 0 }),
}));
