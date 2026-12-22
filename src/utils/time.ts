const two = (n: number) => String(n).padStart(2, '0');

/** Segundos em '1:02:03' ou '2:03'. */
export const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
};

/** Para o leitor de ecrã: '1 hora, 2 minutos e 3 segundos' em forma curta. */
export const spoken = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min ${s % 60} s`;
};
