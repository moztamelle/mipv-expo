import { useEffect, useState } from 'react';

/** Texto de pesquisa: q só muda quando se pára de escrever e tem pelo menos min letras ('' enquanto não tem). */
export default function useSearch(min = 3) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim().length >= min ? text.trim() : ''), 300);
    return () => clearTimeout(timer);
  }, [text, min]);
  return { text, setText, q, pending: (text.trim().length >= min ? text.trim() : '') !== q };
}
