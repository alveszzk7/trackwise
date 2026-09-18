import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, KpiCard, StatusPill } from '@/components/ui';
import { SignalBars } from '@/components/Charts';
import { vehicles, m2m } from '@/data/mock';

export default function M2M() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}>M2M</Text>
          <Text style={{ fontSize: 12, color: c.muted }}>Telemetria & conectividade em tempo real</Text>
        </View>
        <View style={[styles.live, { backgroundColor: c.goodSoft }]}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.good }} />
          <Text style={{ color: c.good, fontFamily: font.bodyBold, fontSize: 10.5 }}>AO VIVO</Text>
        </View>
      </View>

      {/* Mini mapa */}
      <Card style={{ marginHorizontal: spacing.lg, overflow: 'hidden' }}>
        <LinearGradient colors={['#0F2B57', '#1B47A0']} style={{ height: 158 }}>
          <Svg width="100%" height="100%" viewBox="0 0 320 158">
            <G stroke="rgba(255,255,255,.10)" strokeWidth={1}>
              <Path d="M0 40 H320 M0 80 H320 M0 120 H320 M60 0 V158 M140 0 V158 M220 0 V158 M290 0 V158" />
            </G>
            <Path d="M20 130 C90 110 120 60 190 55 S300 40 305 26" stroke="#FFB020" strokeWidth={2.5} fill="none" strokeDasharray="6 6" />
            <Circle cx={20} cy={130} r={11} fill="#5dffa8" opacity={0.25} />
            <Circle cx={20} cy={130} r={6} fill="#5dffa8" />
            <Circle cx={190} cy={55} r={11} fill="#5dffa8" opacity={0.25} />
            <Circle cx={190} cy={55} r={6} fill="#5dffa8" />
            <Circle cx={120} cy={95} r={6} fill="#FFB020" />
          </Svg>
          <View style={styles.mapChip}>
            <Text style={{ color: '#eafff6', fontSize: 11, fontFamily: font.bodyBold }}>🚚 RTK-2F19 · 92 km/h · BR-116, km 214</Text>
          </View>
        </LinearGradient>
      </Card>

      <View style={styles.grid}>
        <KpiCard label="Dispositivos online" value={m2m.online} icon={<Badge bg={c.goodSoft} fg={c.good} name="wifi" />} />
        <KpiCard label="Dados hoje" value={m2m.dataToday} icon={<Badge bg={c.primarySoft} fg={c.primary} name="cellular" />} />
        <KpiCard label="Latência média" value={m2m.latency} icon={<Badge bg={c.amberSoft} fg="#C9860C" name="pulse" />} />
        <KpiCard label="Alertas ativos" value={String(m2m.alerts.length)} icon={<Badge bg={c.badSoft} fg={c.bad} name="warning" />} />
      </View>

      <SectionHeader title="Alertas de telemetria" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        {m2m.alerts.map((a, i) => {
          const tone = a.level === 'bad' ? { bg: c.badSoft, fg: c.bad, ic: 'alert-circle' } : a.level === 'warn' ? { bg: c.amberSoft, fg: '#C9860C', ic: 'trending-up' } : { bg: c.surface2, fg: c.muted, ic: 'cloud-offline' };
          return (
            <View key={i} style={[styles.alert, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
              <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={tone.ic as any} size={18} color={tone.fg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{a.title}</Text>
                <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 2 }}>{a.desc}</Text>
              </View>
            </View>
          );
        })}
      </Card>

      <SectionHeader title="Conectividade por veículo" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        {vehicles.map((v, i) => (
          <Pressable key={v.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push(`/veiculo/${v.id}`)}>
            <SignalBars level={v.signal} />
            <View style={{ flex: 1, marginLeft: 4 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}</Text>
              <Text style={{ fontSize: 11, color: c.muted }}>{v.speed} · {v.model}</Text>
            </View>
            <StatusPill status={v.status} />
          </Pressable>
        ))}
      </Card>
    </ScrollView>
  );
}

function Badge({ bg, fg, name }: { bg: string; fg: string; name: any }) {
  return (
    <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={18} color={fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: 8 },
  live: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  mapChip: { position: 'absolute', left: 12, bottom: 12, backgroundColor: 'rgba(6,18,40,.72)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: spacing.lg, paddingTop: 14 },
  alert: { flexDirection: 'row', gap: 11, paddingVertical: 13, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
});
