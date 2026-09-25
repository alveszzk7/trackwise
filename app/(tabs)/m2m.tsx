import React, { Suspense, lazy, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, KpiCard, StatusPill, ScreenHeader } from '@/components/ui';
import { SignalBars, BarChart, Sparkline } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { TruckIcon } from '@/components/TruckIcon';
import { vehicles, m2m } from '@/data/mock';
import type { M2MAlert } from '@/data/mock';
import { dbEnabled, dbListTelemetryAlerts } from '@/services/db';

// Mapa real só carrega fora do Expo Go (evita o módulo nativo react-native-maps no túnel).
const NATIVE_MAPS = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const FleetMap = lazy(() => import('@/components/FleetMap'));

/** Timestamp ISO -> "agora / há X min / há X h / há X d". */
function relTime(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return 'agora';
  const m = Math.floor(s / 60);
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h} h`;
  return `há ${Math.floor(h / 24)} d`;
}

// Pontos no mini-mapa refletindo o estado dos veículos.
const MAP_DOTS = [
  { x: 20, y: 130, status: 'on' as const },
  { x: 190, y: 55, status: 'on' as const },
  { x: 120, y: 95, status: 'mn' as const },
  { x: 262, y: 40, status: 'on' as const },
  { x: 76, y: 60, status: 'off' as const },
];

export default function M2M() {
  const { c } = useTheme();
  const router = useRouter();
  const [dbAlerts, setDbAlerts] = useState<M2MAlert[] | null>(null);

  // Alertas de telemetria do banco (fallback pro mock se offline/sem Firebase).
  useEffect(() => {
    if (!dbEnabled) return;
    let alive = true;
    dbListTelemetryAlerts(20)
      .then((rows) => {
        if (!alive) return;
        setDbAlerts(rows.map((a) => ({
          level: (a.level as M2MAlert['level']) || 'off',
          vehicle: a.vehicle?.plate ? a.vehicle.plate.toLowerCase() : '',
          title: a.title,
          desc: a.description ?? '',
          when: relTime(a.at),
        })));
      })
      .catch(() => { if (alive) setDbAlerts(null); });
    return () => { alive = false; };
  }, []);

  const alerts = dbAlerts ?? m2m.alerts;
  const dotColor = (s: 'on' | 'off' | 'mn') => (s === 'on' ? '#5dffa8' : s === 'mn' ? '#FFB020' : '#8AA0D6');
  const dataPeak = Math.max(...m2m.dataPerHour.values);
  const peakHour = m2m.dataPerHour.labels[m2m.dataPerHour.values.indexOf(dataPeak)];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader eyebrow="TELEMETRIA" title="M2M" subtitle={`Conectividade em tempo real · ${m2m.updatedAgo}`}
          right={
            <View accessible accessibilityRole="text" accessibilityLabel="Telemetria ao vivo" style={[styles.live, { backgroundColor: c.goodSoft }]}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.good }} />
              <Text style={{ color: c.good, fontFamily: font.bodyBold, fontSize: 10.5 }}>AO VIVO</Text>
            </View>
          } />

        {/* Mini mapa — real (build) com fallback SVG (Expo Go) */}
        <Card style={{ marginHorizontal: spacing.lg, overflow: 'hidden' }}>
          {NATIVE_MAPS ? (
            <Suspense fallback={<View style={{ height: 158, backgroundColor: c.surface2 }} />}>
              <FleetMap height={158} />
            </Suspense>
          ) : (
          <LinearGradient colors={['#0F2B57', '#1B47A0']} style={{ height: 158 }}>
            <Svg width="100%" height="100%" viewBox="0 0 320 158">
              <G stroke="rgba(255,255,255,.10)" strokeWidth={1}>
                <Path d="M0 40 H320 M0 80 H320 M0 120 H320 M60 0 V158 M140 0 V158 M220 0 V158 M290 0 V158" />
              </G>
              <Path d="M20 130 C90 110 120 60 190 55 S300 40 305 26" stroke="#FFB020" strokeWidth={2.5} fill="none" strokeDasharray="6 6" />
              {MAP_DOTS.map((d, i) => (
                <G key={i}>
                  {d.status === 'on' ? <Circle cx={d.x} cy={d.y} r={11} fill={dotColor(d.status)} opacity={0.22} /> : null}
                  <Circle cx={d.x} cy={d.y} r={d.status === 'on' ? 6 : 5} fill={dotColor(d.status)} />
                </G>
              ))}
            </Svg>
            <View style={styles.mapUpdated}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#5dffa8' }} />
              <Text style={{ color: '#eafff6', fontSize: 10, fontFamily: font.bodyBold }}>{m2m.online} online · {m2m.updatedAgo}</Text>
            </View>
            <View style={styles.mapChip}>
              <TruckIcon size={13} color="#eafff6" strokeWidth={2.4} />
              <Text style={{ color: '#eafff6', fontSize: 11, fontFamily: font.bodyBold }}>RTK-2F19 · 92 km/h · BR-116, km 214</Text>
            </View>
          </LinearGradient>
          )}
        </Card>

        {/* Modo motorista: rastrear pelo celular, sem hardware */}
        <Pressable
          onPress={() => router.push('/rastrear' as any)}
          accessibilityRole="button"
          accessibilityLabel="Rastrear pelo celular"
          accessibilityHint="Abre o modo motorista para compartilhar a posição do caminhão"
          style={({ pressed }) => [styles.trackBtn, { backgroundColor: c.primarySoft, marginHorizontal: spacing.lg }, pressed && { opacity: 0.75 }]}
        >
          <Ionicons name="navigate" size={16} color={c.primary} />
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Rastrear pelo celular</Text>
          <Ionicons name="chevron-forward" size={15} color={c.primary} style={{ marginLeft: 'auto' }} />
        </Pressable>

        {/* KPIs com tendência */}
        <View style={styles.grid}>
          <KpiCard label="Dispositivos online" value={m2m.online} trend={m2m.trends.online.label} trendUp={m2m.trends.online.up} icon={<Badge bg={c.goodSoft} fg={c.good} name="wifi" />} />
          <KpiCard label="Dados hoje" value={m2m.dataToday} trend={m2m.trends.data.label} trendUp={m2m.trends.data.up}
            icon={<Badge bg={c.primarySoft} fg={c.primary} name="cellular" />} spark={<Sparkline values={m2m.dataTrend} color={c.good} width={62} height={26} />} />
          <KpiCard label="Latência média" value={m2m.latency} trend={m2m.trends.latency.label} trendUp={m2m.trends.latency.up}
            icon={<Badge bg={c.amberSoft} fg="#C9860C" name="pulse" />} spark={<Sparkline values={m2m.latencyTrend} color={c.primary} width={62} height={26} />} />
          <KpiCard label="Alertas ativos" value={String(alerts.length)} trend={m2m.trends.alerts.label} trendUp={m2m.trends.alerts.up} icon={<Badge bg={c.badSoft} fg={c.bad} name="warning" />} />
        </View>

        {/* Consumo de dados */}
        <SectionHeader title="Consumo de dados · hoje" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ padding: 14, paddingBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ fontFamily: font.display, fontSize: 20, color: c.text }}>{m2m.dataToday}</Text>
                <Text style={{ fontSize: 11.5, color: c.muted, marginBottom: 8 }}>total transmitido · pico às {peakHour}</Text>
              </View>
              <Text style={{ fontSize: 11, color: c.muted, fontFamily: font.bodyBold }}>{m2m.activeSims} SIMs ativos</Text>
            </View>
            <BarChart {...m2m.dataPerHour} />
          </View>
        </Card>

        {/* Alertas de telemetria */}
        <SectionHeader title="Alertas de telemetria" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {alerts.map((a, i) => {
            const tone = a.level === 'bad' ? { bg: c.badSoft, fg: c.bad, ic: 'alert-circle' } : a.level === 'warn' ? { bg: c.amberSoft, fg: '#C9860C', ic: 'trending-up' } : { bg: c.surface2, fg: c.muted, ic: 'cloud-offline' };
            const sev = a.level === 'bad' ? 'crítico' : a.level === 'warn' ? 'atenção' : 'offline';
            return (
              <Pressable key={i} onPress={() => { if (a.vehicle) router.push(`/veiculo/${a.vehicle}` as any); }}
                accessibilityRole="button"
                accessibilityLabel={`Alerta ${sev}: ${a.title}. ${a.desc}. ${a.when}`}
                accessibilityHint="Abre o detalhe do veículo"
                style={({ pressed }) => [styles.alert, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, pressed && { opacity: 0.7 }]}>
                <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={tone.ic as any} size={18} color={tone.fg} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{a.title}</Text>
                  <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 2 }}>{a.desc}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text style={{ fontSize: 10, color: tone.fg, fontFamily: font.bodyBold }}>{a.when}</Text>
                  <Ionicons name="chevron-forward" size={15} color={c.muted2} />
                </View>
              </Pressable>
            );
          })}
        </Card>

        {/* Conectividade por veículo */}
        <SectionHeader title="Conectividade por veículo" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {vehicles.map((v, i) => (
            <Pressable key={v.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push(`/veiculo/${v.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${v.plate}, ${v.model}, ${v.speed}, sinal ${v.signal} de 4`}
              accessibilityHint="Abre o detalhe do veículo">
              <SignalBars level={v.signal} />
              <View style={{ flex: 1, marginLeft: 4 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}</Text>
                <Text style={{ fontSize: 11, color: c.muted }}>{v.speed} · {v.model}</Text>
              </View>
              <StatusPill status={v.status} />
            </Pressable>
          ))}
        </Card>
      </ResponsiveScroll>
    </View>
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
  live: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  mapChip: { position: 'absolute', left: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(6,18,40,.72)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  mapUpdated: { position: 'absolute', right: 12, top: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(6,18,40,.6)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  trackBtn: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 14, marginTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: spacing.lg, paddingTop: 14 },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 13, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
});
