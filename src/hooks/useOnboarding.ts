import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@trackwise/onboarded';

/**
 * Controla o tutorial de boas-vindas exibido apenas na primeira abertura.
 * `onboarded` fica `null` enquanto lê o AsyncStorage (evita piscar a tela errada).
 */
export function useOnboarding() {
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => setOnboarded(v === '1'))
      .catch(() => setOnboarded(false));
  }, []);

  const complete = useCallback(async () => {
    setOnboarded(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* segue mesmo sem persistir */
    }
  }, []);

  return { onboarded, ready: onboarded !== null, complete };
}
