import { useEffect, useState } from 'react';

/** Retorna false por `delay` ms e depois true — usado para exibir skeletons no carregamento. */
export function useReady(delay = 550) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return ready;
}
