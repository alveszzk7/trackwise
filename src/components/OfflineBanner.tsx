import React from 'react';
import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNetwork } from '@/context/NetworkContext';
import { font } from '@/theme/ThemeContext';

/** Pílula discreta exibida quando o app está sem conexão. */
export function OfflineBanner() {
  const { online } = useNetwork();
  const insets = useSafeAreaInsets();
  if (online) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 78, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#0B1E3F', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 }}>
        <Ionicons name="cloud-offline-outline" size={15} color="#FFB020" />
        <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12 }}>Sem conexão · modo offline</Text>
      </View>
    </View>
  );
}
