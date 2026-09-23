import { useEffect } from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';

// Push nativo só existe fora do Expo Go (build de dev/produção).
const PUSH_AVAILABLE = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

/**
 * Registra o dispositivo para notificações ao abrir o app.
 * Importa src/services/notifications.ts dinamicamente para não carregar
 * expo-notifications (módulo nativo) no Expo Go.
 */
export function usePush() {
  useEffect(() => {
    if (!PUSH_AVAILABLE) return;
    (async () => {
      try {
        const n = await import('@/services/notifications');
        await n.registerForPush();
      } catch {
        /* ignore */
      }
    })();
  }, []);
}
