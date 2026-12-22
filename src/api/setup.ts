import axios, { type AxiosError } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { type ApiResult, HTTP_STATUS, type HttpError } from './api-response-status';
import { compressImage } from '@/utils/compress-image';

/** Em desenvolvimento, a API corre no computador que serve a app (o mesmo endereço do "expo start"). */
const devUrl = () => {
  if (!__DEV__) return '';
  const host = Platform.OS === 'web' ? 'localhost' : Constants.expoConfig?.hostUri?.split(':')[0];
  return host ? `http://10.26.237.3:3040` : '';
};

export const BASE_URL = "http://10.26.237.3:3040"

const apiClient = axios.create({ baseURL: BASE_URL, timeout: 25000, headers: { 'Content-Type': 'application/json' } });

export const fileUrl = (name?: string | null) => (name ? `${BASE_URL}/api/file/${encodeURIComponent(name)}` : undefined);

let token: string | null = null;
export const setToken = (value: string | null) => {
  token = value;
};

interface Handlers {
  /** A sessão deixou de ser válida (palavra-passe trocada, conta desactivada). */
  unauthorized?: () => void;
  /** Palavra-passe temporária: a API recusa tudo até ser trocada. */
  passwordChange?: () => void;
}
let handlers: Handlers = {};
export const setApiHandlers = (value: Handlers) => {
  handlers = value;
};

apiClient.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Basic ${token}`;
  return config;
});

const toHttpError = (error: unknown): HttpError => {
  const { response, request: sent, config } = error as AxiosError<HttpError>;
  if (response) {
    const data = response.data;
    if (response.status === 401 && token && !config?.url?.includes('/api/user/')) handlers.unauthorized?.();
    if (data?.status === HTTP_STATUS.PASSWORD_CHANGE_REQUIRED) handlers.passwordChange?.();
    return typeof data === 'object' && data ? data : { status: HTTP_STATUS.UNEXPECTED_ERROR };
  }
  return { status: sent ? HTTP_STATUS.NETWORK_ERROR : HTTP_STATUS.UNEXPECTED_ERROR };
};

/** Pedido à API que nunca lança: devolve { ok, data } ou { ok: false, error }. */
export async function request<T>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  options: { data?: unknown; params?: Record<string, unknown>; headers?: Record<string, string>; timeout?: number } = {}
): Promise<ApiResult<T>> {
  try {
    const response = await apiClient.request<T>({ method, url, ...options });
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, error: toHttpError(error) };
  }
}

/** Envio de uma imagem (multipart), a partir do endereço dela no aparelho. Vai reduzida até 500 KB. */
export async function uploadFile<T>(url: string, field: string, original: string): Promise<ApiResult<T>> {
  const uri = await compressImage(original);
  const form = new FormData();
  if (Platform.OS === 'web') form.append(field, await (await fetch(uri)).blob(), 'foto.jpg');
  else form.append(field, { uri, name: 'foto.jpg', type: 'image/jpeg' } as unknown as Blob);
  return request<T>('post', url, { data: form, headers: { 'Content-Type': 'multipart/form-data' } });
}

/**
 * Formulário com um documento anexo (campo ficheiro). Tem mais tempo do que os outros pedidos: pode ter 20 MB.
 * Um documento que seja imagem vai reduzido até 500 KB (lado maior até 2400 px, para o texto se ler); os outros ficheiros vão como estão.
 */
export async function sendForm<T>(method: 'post' | 'put', url: string, values: Record<string, string>, anexo: { uri: string; name: string; type: string } | null): Promise<ApiResult<T>> {
  const file = anexo?.type.startsWith('image/')
    ? { uri: await compressImage(anexo.uri, 2400), name: `${anexo.name.replace(/\.[^.]+$/, '')}.jpg`, type: 'image/jpeg' }
    : anexo;
  const form = new FormData();
  Object.entries(values).forEach(([k, v]) => form.append(k, v));
  // O React Native codifica o nome do ficheiro (acentos e espaços): segue à parte
  if (file) form.append('ficheiro_nome', file.name);
  if (file && Platform.OS === 'web') form.append('ficheiro', await (await fetch(file.uri)).blob(), file.name);
  else if (file) form.append('ficheiro', { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
  return request<T>(method, url, { data: form, timeout: 300_000, headers: { 'Content-Type': 'multipart/form-data' } });
}
