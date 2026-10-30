import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, ROLE_CONFIG } from '@/context/AuthContext';
import { font } from '@/theme/ThemeContext';

/**
 * Aviso flutuante do "Ver como" (fase de testes): mostra qual visão está ativa
 * e volta para a visão real com um toque. Some quando não há simulação.
 */
export function PreviewBanner() {
  const { previewRole, realRole, setPreviewRole } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  if (!previewRole || !realRole) return null;

  const exit = async () => {
    await setPreviewRole(null);
    router.replace('/(tabs)');
  };

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 74 }]}>
      <View style={styles.pill}>
        <Ionicons name="eye-outline" size={15} color="#3a2a00" />
        <Text style={styles.txt} numberOfLines={1}>Vendo como {ROLE_CONFIG[previewRole].name}</Text>
        <Pressable onPress={exit} hitSlop={10} accessibilityRole="button"
          accessibilityLabel={`Voltar para a visão de ${ROLE_CONFIG[realRole].name}`} style={styles.btn}>
          <Text style={styles.btnTxt}>Voltar</Text>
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
