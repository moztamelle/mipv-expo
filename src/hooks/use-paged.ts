import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import type { Paginated } from '@/model/church';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Lista por páginas: a seguinte carrega ao chegar ao fim. path null: ainda não carrega. campo: onde vem a lista na resposta. */
export function usePaged<T extends { id: number }>(path: string | null, params: Record<string, unknown> = {}, campo = 'data') {
  const [items, setItems] = useState<T[]>([]);
  const [state, setState] = useState({ page: 0, totalPages: 1, loading: true, error: '' });
  const seq = useRef(0);
  const key = JSON.stringify(params);

  const load = useCallback(
    async (page: number) => {
      if (!path) return;
      const current = ++seq.current;
      setState((s) => ({ ...s, loading: true, error: '' }));
      const r = await api.get<Pick<Paginated<T>, 'pagination'> & Record<string, unknown>>(path, { ...JSON.parse(key), page });
      if (current !== seq.current) return;
      if (!r.ok) return setState((s) => ({ ...s, loading: false, error: errorMessage(r.error) }));
      const rows = r.data[campo] as T[];
      setItems((old) => (page === 1 ? rows : [...old, ...rows.filter((n) => !old.some((o) => o.id === n.id))]));
      setState({ page, totalPages: r.data.pagination.totalPages, loading: false, error: '' });
    },
    [path, key, campo]
  );

  useEffect(() => {
    setItems([]);
    void load(1);
  }, [load]);

  return {
    ...state,
    items,
    setItems,
    reload: () => load(1),
    more: () => {
      if (!state.loading && !state.error && state.page < state.totalPages) void load(state.page + 1);
    },
  };
}
