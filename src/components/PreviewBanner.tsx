import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, ROLE_CONFIG } from '@/context/AuthContext';
import { font } from '@/theme/ThemeContext';

/**
 * Aviso flutuante da fase de testes: mostra se a tela está com dados de
 * demonstração e/ou "vendo como" outro perfil, com um atalho para sair.
 * Some quando nenhum dos dois está ativo.
 */
export function PreviewBanner() {
  const { previewRole, realRole, setPreviewRole, demoMode, setDemoMode } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  if (!realRole || (!previewRole && !demoMode)) return null;

  // "Ver como" tem prioridade no botão: é o que muda a navegação.
  const label = previewRole
    ? `${demoMode ? 'Demonstração · ' : ''}Vendo como ${ROLE_CONFIG[previewRole].name}`
    : 'Dados de demonstração';
  const action = previewRole ? 'Voltar' : 'Desligar';
  const onPress = async () => {
    if (previewRole) {
      await setPreviewRole(null);
      router.replace('/(tabs)');
    } else {
      await setDemoMode(false);
    }
  };

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 74 }]}>
      <View style={styles.pill}>
        <Ionicons name={previewRole ? 'eye-outline' : 'flask-outline'} size={15} color="#3a2a00" />
        <Text style={styles.txt} numberOfLines={1}>{label}</Text>
        <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button"
          accessibilityLabel={previewRole ? `Voltar para a visão de ${ROLE_CONFIG[realRole].name}` : 'Desligar dados de demonstração'}
          style={styles.btn}>
          <Text style={styles.btnTxt}>{action}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 50 },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFC24D',
    borderRadius: 24, paddingLeft: 14, paddingRight: 6, paddingVertical: 6, maxWidth: '92%',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  txt: { color: '#3a2a00', fontFamily: font.bodyBold, fontSize: 12.5, flexShrink: 1 },
  btn: { backgroundColor: '#3a2a00', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 6 },
  btnTxt: { color: '#FFE2A6', fontFamily: font.bodyBold, fontSize: 12 },
});
