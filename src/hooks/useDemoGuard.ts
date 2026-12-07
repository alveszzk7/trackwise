import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '@/context/AuthContext';

/**
 * No modo demonstração o lançamento fica só neste aparelho (aparece nas telas
 * fictícias, nunca vai ao banco). Antes de abrir o formulário, deixa a pessoa
 * escolher entre testar na demonstração ou desligar e gravar de verdade.
 */
export function useDemoGuard() {
  const { demoMode, setDemoMode } = useAuth();
  return useCallback(
    (action: () => void) => {
      if (!demoMode) { action(); return; }
      Alert.alert(
        'Modo demonstração',
        'Na demonstração o lançamento aparece na tela para você testar, mas não é gravado no banco.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Gravar de verdade', onPress: () => { setDemoMode(false).then(action); } },
          { text: 'Testar aqui', onPress: action },
        ],
      );
    },
    [demoMode, setDemoMode],
  );
}
