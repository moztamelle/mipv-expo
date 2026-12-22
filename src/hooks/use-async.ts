import type { ApiResult, HttpError } from '@/api/api-response-status';
import { errorMessage } from '@/api/api-response-status';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Carrega dados da API e volta a carregar quando as dependências mudam.
 * Ignora respostas antigas (um pedido mais recente ganha).
 */
export function useAsync<T>(loader: () => Promise<ApiResult<T>>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<HttpError | null>(null);
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);

  const reload = useCallback(async () => {
    const current = ++seq.current;
    setLoading(true);
    const result = await loader();
    if (current !== seq.current) return;
    if (result.ok) {
      setData(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, setData, error, errorText: error ? errorMessage(error) : '', loading, reload };
}
