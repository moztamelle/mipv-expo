import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

/** Actualiza ao voltar a um ecrã (a primeira vez já carrega sozinho). */
export default function useRefreshOnFocus(reload: () => unknown) {
  const first = useRef(true);
  const latest = useRef(reload);
  latest.current = reload;
  useFocusEffect(
    useCallback(() => {
      if (first.current) first.current = false;
      else void latest.current();
    }, [])
  );
}
