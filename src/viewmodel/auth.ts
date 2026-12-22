import api from '@/api';
import { errorMessage, HTTP_STATUS, type HttpError } from '@/api/api-response-status';
import type { User } from '@/model/user';
import { leaveAuth, navigationRef } from '@/routes/navigation-ref';
import useAppInfo from '@/zustand/app-info';
import useAuthFlow from '@/zustand/auth-flow';
import { confirmAction } from '@/zustand/dialog';

interface CodeSent {
  email_whatsapp: string;
  canal: 'WHATSAPP' | 'EMAIL';
  hash_confirmation: string;
}

/** Cada acção devolve o erro a mostrar, ou null se correu bem (e já mudou de ecrã). */
type Result = Promise<HttpError | null>;

const enter = async (user: User) => {
  await useAppInfo.getState().signIn(user);
  if (user.deve_trocar_senha) navigationRef.navigate('TrocarPalavraPasse', { obrigatoria: true });
  else leaveAuth();
};

const codeSent = (tipo: 'CREATION' | 'RECOVER', data: CodeSent, password = '') => {
  useAuthFlow.getState().set({ tipo, login: data.email_whatsapp, canal: data.canal, hash: data.hash_confirmation, codigo: '', password });
  navigationRef.navigate('Codigo');
};

export const login = async (email_whatsapp: string, password: string): Result => {
  const r = await api.post<User>('/api/user/authentication', { email_whatsapp: email_whatsapp.trim(), password: password.trim() });
  if (r.ok) {
    await enter(r.data);
    return null;
  }
  if (r.error.status === HTTP_STATUS.NOT_FOUND) {
    const criar = await confirmAction({
      title: 'Conta não encontrada',
      message: 'Não existe nenhuma conta com este número ou email. Quer criar uma?',
      confirmLabel: 'Criar conta',
    });
    if (criar) navigationRef.navigate('Registo');
    return null;
  }
  return r.error;
};

export const signup = async (values: Record<string, unknown> & { password: string }): Result => {
  const r = await api.post<CodeSent>('/api/user/signup', values);
  if (!r.ok) return r.error;
  codeSent('CREATION', r.data, values.password);
  return null;
};

export const recover = async (email_whatsapp: string): Result => {
  const r = await api.post<CodeSent>('/api/user/recover', { email_whatsapp: email_whatsapp.trim() });
  if (!r.ok) return r.error;
  codeSent('RECOVER', r.data);
  return null;
};

export const confirmCode = async (codigo: string): Result => {
  const flow = useAuthFlow.getState();
  const r = await api.post(`/api/user/confirmation?type=${flow.tipo}`, { email_whatsapp: flow.login, hash_confirmation: codigo + flow.hash });
  if (!r.ok) return r.error;
  if (flow.tipo === 'RECOVER') {
    flow.set({ codigo });
    navigationRef.navigate('NovaPalavraPasse');
    return null;
  }
  const error = await login(flow.login, flow.password);
  flow.set({ password: '' });
  // Conta confirmada, mas sem ligação para entrar: a pessoa entra com os seus dados
  if (error) navigationRef.navigate('Login');
  return null;
};

export const resendCode = async (): Promise<string> => {
  const flow = useAuthFlow.getState();
  const r = await api.post<CodeSent>('/api/user/resend', { email_whatsapp: flow.login });
  if (!r.ok) return errorMessage(r.error);
  flow.set({ hash: r.data.hash_confirmation, canal: r.data.canal });
  return '';
};

export const resetPassword = async (password: string): Result => {
  const flow = useAuthFlow.getState();
  const r = await api.post<User>('/api/user/reset-password', {
    email_whatsapp: flow.login,
    hash_confirmation: flow.codigo + flow.hash,
    password: password.trim(),
  });
  if (!r.ok) return r.error;
  await enter(r.data);
  return null;
};

export const changePassword = async (password_atual: string, password: string): Result => {
  const r = await api.post<User>('/api/user/change-password', { password_atual: password_atual.trim(), password: password.trim() });
  if (!r.ok) return r.error;
  await enter(r.data);
  return null;
};
