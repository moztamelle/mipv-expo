import { request, sendForm, uploadFile } from './setup';

/** Atalhos para os pedidos à API (todos devolvem ApiResult, nunca lançam). */
const api = {
  get: <T>(url: string, params?: Record<string, unknown>) => request<T>('get', url, { params }),
  post: <T>(url: string, data?: unknown, headers?: Record<string, string>) => request<T>('post', url, { data, headers }),
  put: <T>(url: string, data?: unknown) => request<T>('put', url, { data }),
  patch: <T>(url: string, data?: unknown) => request<T>('patch', url, { data }),
  delete: <T>(url: string, data?: unknown) => request<T>('delete', url, { data }),
  upload: uploadFile,
  form: sendForm,
};

export default api;
