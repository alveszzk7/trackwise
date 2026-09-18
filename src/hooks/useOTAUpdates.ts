import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';

/**
 * Aplica atualizações OTA (EAS Update) automaticamente:
 * verifica ao abrir o app e sempre que ele volta do segundo plano.
 * Se houver atualização, baixa e reinicia para aplicar na hora.
 *
 * Offline-safe: as chamadas ficam em try/catch e nunca travam o app.
 * Não roda em desenvolvimento / Expo Go (Updates.isEnabled = false).
 */
export function useOTAUpdates() {
  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;

    let running = false;
    const check = async () => {
      if (running) return;
      running = true;
      try {
        const res = await Updates.checkForUpdateAsync();
        if (res.isAvailable) {
          await Updates.fetchUpdateAsync();
          await Updates.reloadAsync(); // aplica imediatamente
        }
      } catch {
        // sem rede ou erro de checagem: segue com a versão em cache (offline)
      } finally {
        running = false;
      }
    };

    check();
    const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
      if (s === 'active') check();
    });
    return () => sub.remove();
  }, []);
}
