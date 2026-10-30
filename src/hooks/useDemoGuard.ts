import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '@/context/AuthContext';

/**
 * Lançar algo no modo demonstração gravaria no banco REAL, mas o registro
 * ficaria escondido atrás dos dados fictícios. Então, antes de abrir um
 * formulário, avisa e oferece desligar a demonstração.
 */
export function useDemoGuard() {
  const { demoMode, setDemoMode } = useAuth();
  return useCallback(
    (action: () => void) => {
      if (!demoMode) { action(); return; }
      Alert.alert(
        'Você está vendo dados de demonstração',
        'O que você lançar vai para o banco de verdade. Desligue a demonstração para ver seus dados reais.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Desligar e lançar', onPress: () => { setDemoMode(false).then(action); } },
        ],
      );
    },
    [demoMode, setDemoMode],
  );
}
