import React, { Suspense, lazy, useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, EmptyState } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import type { Pin } from '@/components/FleetMap';

const NATIVE_MAPS = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const FleetMap = lazy(() => import('@/components/FleetMap'));

function ago(iso?: string | null): string | null {
  if (!iso) return null;
  const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'agora';
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  return h < 24 ? `há ${h} h` : `há ${Math.floor(h / 24)} d`;
}

/** Onde o veículo está agora (última posição do GPS do celular ou do rastreador). */
export default function MapaVeiculo() {
  const { id, plate } = useLocalSearchParams<{ id: string; plate?: string }>();
  const { c } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { demoMode } = useAuth();
  const [pin, setPin] = useState<Pin | null>(null);
  const onPins = useCallback((ps: Pin[]) => setPin(ps[0] ?? null), []);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={styles.head}>
        <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}
          accessibilityRole="button" accessibilityLabel="Voltar">
          <Ionicons name="chevron-back" size={18} color={c.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.displayBold, fontSize: 19, color: c.text }}>{pin?.title ?? plate ?? 'Veículo'}</Text>
          <Text style={{ fontSize: 12, color: c.muted }}>
            {pin ? [pin.desc, ago(pin.seenAt)].filter(Boolean).join(' · ') : 'Localização atual'}
          </Text>
        </View>
      </View>

      {NATIVE_MAPS ? (
        <View style={{ paddingHorizontal: spacing.lg }}>
          <Suspense fallback={<View style={{ height: height * 0.7, borderRadius: 16, backgroundColor: c.surface2 }} />}>
            <FleetMap height={height - insets.top - insets.bottom - 110} focusId={id} demo={demoMode} onPins={onPins} />
          </Suspense>
        </View>
      ) : (
        <Card style={{ marginHorizontal: spacing.lg }}>
          <EmptyState icon="map-outline" title="Mapa indisponível no Expo Go" subtitle="Abra o app instalado (APK) para ver o mapa." />
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingBottom: 10 },
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
