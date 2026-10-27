import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';

/** Com o app aberto, confere se há versão nova a cada 15 minutos. */
const CHECK_EVERY_MS = 15 * 60 * 1000;

/**
 * Aplica atualizações OTA (EAS Update) automaticamente, sem a pessoa fazer nada:
 *  - ao abrir o app: baixa e reinicia na hora (ainda na abertura);
 *  - ao voltar do segundo plano: idem;
 *  - com o app aberto: baixa em silêncio a cada 15 min e aplica na próxima vez
 *    que o app voltar para a tela — nunca reinicia no meio de um lançamento.
 *
 * Offline-safe: as chamadas ficam em try/catch e nunca travam o app.
 * Não roda em desenvolvimento / Expo Go (Updates.isEnabled = false).
 */
export function useOTAUpdates() {
  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;

    let running = false;
    let downloaded = false;

    const check = async (applyNow: boolean) => {
      if (running) return;
      running = true;
      try {
        if (!downloaded) {
          const res = await Updates.checkForUpdateAsync();
          if (res.isAvailable) {
            await Updates.fetchUpdateAsync();
            downloaded = true;
          }
        }
        if (downloaded && applyNow) await Updates.reloadAsync();
      } catch {
        // sem rede ou erro de checagem: segue com a versão em cache (offline)
      } finally {
        running = false;
      }
    };

    check(true);
    const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
      if (s === 'active') check(true);
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') check(false);
    }, CHECK_EVERY_MS);
    return () => { sub.remove(); clearInterval(timer); };
  }, []);
}
