export const HTTP_STATUS = {
  USER_EXISTS: 'USER_EXISTS',
  USER_BLOCKED: 'USER_BLOCKED',
  SUCCESS: 'SUCCESS',
  SERVER_ERROR: 'SERVER_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  NOT_FOUND: 'NOT_FOUND',
  FORBIDDEN: 'FORBIDDEN',
  EVENTO_LOTADO: 'EVENTO_LOTADO',
  PASSWORD_CHANGE_REQUIRED: 'PASSWORD_CHANGE_REQUIRED',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNEXPECTED_ERROR: 'UNEXPECTED_ERROR',
};

/** Erro devolvido pela API: { status, details, path }. details é texto ou um erro por campo. */
export interface HttpError {
  status: string;
  details?: string | Record<string, string>;
  path?: string;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: HttpError };

/** Texto para mostrar ao utilizador a partir de um erro da API. */
export const errorMessage = (error: HttpError): string => {
  if (error.status === HTTP_STATUS.NETWORK_ERROR) return 'Sem ligação à internet. Verifique a sua ligação.';
  if (typeof error.details === 'string') return error.details;
  if (error.details && typeof error.details === 'object') {
    return Object.values(error.details).join(' ');
  }
  return 'Ocorreu um erro inesperado. Tente novamente.';
};

/** Erros por campo (para os formulários), quando a API os devolve. */
export const fieldErrors = (error: HttpError): Record<string, string> =>
  error.details && typeof error.details === 'object' ? error.details : {};
