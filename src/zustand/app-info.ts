import api from '@/api';
import { setToken } from '@/api/setup';
import type { User } from '@/model/user';
import { registerPush } from '@/services/push';
import storage from '@/utils/storage';
import { create } from 'zustand';

interface AppInfo {
  /** null: visitante (vê os conteúdos e os eventos, sem participar). */
  user: User | null;
  unread: number;
  /** Ao abrir a app: recupera a sessão guardada. Sem internet, entra com os últimos dados conhecidos. */
  restore: () => Promise<void>;
  /** Depois de entrar ou trocar a palavra-passe. */
  signIn: (user: User) => Promise<void>;
  setUser: (user: User) => void;
  refreshUser: () => Promise<void>;
  signOut: (avisarApi?: boolean) => Promise<void>;
  refreshUnread: () => Promise<void>;
}

const useAppInfo = create<AppInfo>((set, get) => ({
  user: null,
  unread: 0,
  restore: async () => {
    const token = await storage.get('TOKEN');
    if (!token) return;
    setToken(token);
    const r = await api.get<User>('/api/user/me');
    if (r.ok) {
      get().setUser(r.data);
      void registerPush();
      void get().refreshUnread();
      return;
    }
    if (['UNAUTHORIZED', 'NOT_FOUND', 'USER_BLOCKED', 'ACCESS_DENIED', 'FORBIDDEN'].includes(r.error.status)) return get().signOut(false);
    try {
      const saved = await storage.get('USER');
      if (saved) set({ user: JSON.parse(saved) });
    } catch {
      // Dados guardados ilegíveis: continua como visitante até haver ligação
    }
  },
  signIn: async ({ token, ...user }) => {
    if (token) {
      setToken(token);
      await storage.set('TOKEN', token);
    }
    get().setUser(user);
    if (user.deve_trocar_senha) return;
    void registerPush();
    void get().refreshUnread();
  },
  setUser: (user) => {
    set({ user });
    void storage.set('USER', JSON.stringify(user));
  },
  refreshUser: async () => {
    const r = await api.get<User>('/api/user/me');
    if (r.ok) get().setUser(r.data);
  },
  signOut: async (avisarApi = true) => {
    const fcm = await storage.get('PUSH_TOKEN');
    // Sem este aviso, o aparelho continuaria a receber as notificações desta conta
    if (avisarApi) await api.post('/api/user/signout', {}, fcm ? { fcm } : undefined);
    setToken(null);
    set({ user: null, unread: 0 });
    await Promise.all([storage.remove('TOKEN'), storage.remove('USER'), storage.remove('PUSH_TOKEN')]);
  },
  refreshUnread: async () => {
    if (!get().user) return;
    const r = await api.get<{ nao_lidas: number }>('/api/notificacoes/nao-lidas');
    if (r.ok) set({ unread: r.data.nao_lidas });
  },
}));

export default useAppInfo;
