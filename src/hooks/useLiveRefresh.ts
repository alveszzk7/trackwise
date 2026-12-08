import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/** De quanto em quanto tempo as telas buscam dados novos no servidor. */
export const LIVE_REFRESH_MS = 15_000;

/**
 * Tempo quase real: enquanto a tela está À VISTA e o app aberto, chama `fn`
 * a cada 15 s (e logo ao voltar para o app). Fora de foco ou em segundo plano
 * não busca nada — não gasta bateria nem dados à toa.
 */
export function useLiveRefresh(fn: () => unknown, enabled = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      const run = () => { try { Promise.resolve(ref.current()).catch(() => {}); } catch { /* ignora */ } };
      const id = setInterval(() => { if (AppState.currentState === 'active') run(); }, LIVE_REFRESH_MS);
      const sub = AppState.addEventListener('change', (s) => { if (s === 'active') run(); });
      return () => { clearInterval(id); sub.remove(); };
    }, [enabled]),
  );
}

/**
 * Mesma ideia para componentes fora das telas (ex.: mapa dentro de um card):
 * só roda com o app aberto.
 */
export function useLiveInterval(fn: () => unknown, enabled = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!enabled) return undefined;
    const id = setInterval(() => {
      if (AppState.currentState === 'active') { try { Promise.resolve(ref.current()).catch(() => {}); } catch { /* ignora */ } }
    }, LIVE_REFRESH_MS);
    return () => clearInterval(id);
  }, [enabled]);
}
