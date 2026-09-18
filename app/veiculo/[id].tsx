import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, KpiCard, StatusPill } from '@/components/ui';
import { EntrySheet } from '@/components/EntrySheet';
import { vehicles } from '@/data/mock';

const MAINTENANCE = [
  { emoji: '🔧', title: 'Troca de óleo e filtros', meta: '02 set · 415.100 km', cost: 'R$ 1.240' },
  { emoji: '🛞', title: 'Rodízio de pneus', meta: '18 ago · 409.800 km', cost: 'R$ 3.900' },
];

export default function VehicleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [sheet, setSheet] = useState(false);

  const v = vehicles.find((x) => x.id === id);
  if (!v) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  const signalLabel = v.signal >= 3 ? 'Forte' : v.signal > 0 ? 'Fraco' : 'Sem sinal';

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={18} color={c.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}>{v.plate}</Text>
            <Text style={{ fontSize: 12, color: c.muted }}>{v.model}</Text>
          </View>
          <StatusPill status={v.status} />
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <LinearGradient colors={[c.heroFrom, c.heroTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.lg, padding: 18 }}>
            <Text style={{ fontFamily: font.displayBold, fontSize: 24, color: '#fff' }}>{v.plate}</Text>
            <Text style={{ fontSize: 12.5, color: '#AEBFE8', marginTop: 2 }}>{v.model} · {v.year}</Text>
            <View style={{ flexDirection: 'row', gap: 20, marginTop: 16 }}>
              <Info label="Velocidade" value={v.speed} />
              <Info label="Hodômetro" value={v.odometer} />
              <Info label="Sinal M2M" value={signalLabel} />
            </View>
          </LinearGradient>
        </View>

        <View style={styles.grid}>
          <KpiCard label="Custo por km" value={v.costPerKm} trend="acima da média" />
          <KpiCard label="Consumo médio" value={v.consumption} trend="dentro do previsto" trendUp />
          <KpiCard label="Km no mês" value={v.kmMonth} />
          <KpiCard label="Custo total" value={v.totalCost} />
        </View>

        <SectionHeader title="Localização atual" action="Mapa" onAction={() => router.push('/(tabs)/m2m')} />
        <Card style={{ marginHorizontal: spacing.lg, overflow: 'hidden' }}>
          <LinearGradient colors={['#0F2B57', '#1B47A0']} style={{ height: 120 }}>
            <Svg width="100%" height="100%" viewBox="0 0 320 120">
              <G stroke="rgba(255,255,255,.10)"><Path d="M0 40 H320 M0 80 H320 M80 0 V120 M180 0 V120 M260 0 V120" /></G>
              <Path d="M20 100 C100 90 160 40 300 30" stroke="#FFB020" strokeWidth={2.5} fill="none" strokeDasharray="6 6" />
              <Circle cx={220} cy={52} r={11} fill="#5dffa8" opacity={0.25} />
              <Circle cx={220} cy={52} r={6} fill="#5dffa8" />
            </Svg>
            <View style={styles.chip}>
              <Text style={{ color: '#eafff6', fontSize: 11, fontFamily: font.bodyBold }}>📍 {v.location}</Text>
            </View>
          </LinearGradient>
        </Card>

        <SectionHeader title="Histórico de manutenção" action="+ Registrar" onAction={() => setSheet(true)} />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {MAINTENANCE.map((m, i) => (
            <View key={i} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
              <View style={[styles.mIcon, { backgroundColor: c.surface2 }]}><Text style={{ fontSize: 16 }}>{m.emoji}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{m.title}</Text>
                <Text style={{ fontSize: 11, color: c.muted }}>{m.meta}</Text>
              </View>
              <Text style={{ fontFamily: font.display, fontSize: 13, color: c.text }}>{m.cost}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>

      <EntrySheet kind={sheet ? 'despesa' : null} onClose={() => setSheet(false)} />
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text style={{ fontSize: 10.5, color: '#9FB4E6' }}>{label}</Text>
      <Text style={{ fontFamily: font.display, fontSize: 16, color: '#fff' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingBottom: 8 },
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: spacing.lg, paddingTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  mIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  chip: { position: 'absolute', left: 12, bottom: 10, backgroundColor: 'rgba(6,18,40,.72)', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 11 },
});
