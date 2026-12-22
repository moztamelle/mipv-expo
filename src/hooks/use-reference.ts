import api from '@/api';
import type { Departamento, Filial } from '@/model/church';
import { useAsync } from './use-async';

export const useFiliais = () => {
  const { data } = useAsync(() => api.get<Filial[]>('/api/filiais'), []);
  return (data ?? []).filter((f) => f.estado === 'ATIVA');
};

export const useDepartamentos = () => useAsync(() => api.get<Departamento[]>('/api/departamentos'), []);
