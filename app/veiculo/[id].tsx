import React, { Suspense, lazy, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, KpiCard, StatusPill, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { SkeletonList } from '@/components/Skeleton';
import { EntrySheet } from '@/components/EntrySheet';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbListVehicles, type DbVehicle } from '@/services/db';
import { vehicles as mockVehicles } from '@/data/mock';
import Constants, { ExecutionEnvironment } from 'expo-constants';

const NATIVE_MAPS = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const FleetMap = lazy(() => import('@/components/FleetMap'));

const MAINTENANCE = [
  { emoji: '🔧', title: 'Troca de óleo e filtros', meta: '02 set · 415.100 km', cost: 'R$ 1.240' },
  { emoji: '🛞', title: 'Rodízio de pneus', meta: '18 ago · 409.800 km', cost: 'R$ 3.900' },
];

export default function VehicleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const router = useRouter();
  const { canDo, demoMode } = useAuth();
  const [sheet, setSheet] = useState(false);
  const [tab, setTab] = useState<'tele' | 'custos' | 'manut'>('tele');
  const [dbVehicle, setDbVehicle] = useState<DbVehicle | null | undefined>(undefined);

  const mockV = mockVehicles.find((x) => x.id === id);

  useEffect(() => {
    if (demoMode || mockV) return;
    if (!dbEnabled) { setDbVehicle(null); return; }
    let alive = true;
    dbListVehicles().then((rows) => {
      if (!alive) return;
      setDbVehicle(rows.find((v) => v.id === id) ?? null);
    }).catch(() => { if (alive) setDbVehicle(null); });
    return () => { alive = false; };
  }, [id, demoMode]);

  if (demoMode && mockV) {
    return <MockVehicleDetail v={mockV} c={c} router={router} canDo={canDo} tab={tab} setTab={setTab} sheet={sheet} setSheet={setSheet} />;
  }

  if (dbVehicle === undefined) {
    return <View style={{ flex: 1, backgroundColor: c.bg, padding: spacing.lg }}><SkeletonList rows={5} /></View>;
  }

  if (!dbVehicle) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={styles.head}>
          <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={18} color={c.text} />
          </Pressable>
        </View>
        <Card style={{ marginHorizontal: spacing.lg }}>
          <EmptyState icon="bus-outline" title="Veículo não encontrado" subtitle="Este veículo pode ter sido removido." />
        </Card>
      </View>
    );
  }

  const odom = dbVehicle.odometerKm ? `${Math.round(dbVehicle.odometerKm).toLocaleString('pt-BR')} km` : '—';
  const TABS: [typeof tab, string][] = [['tele', 'Telemetria'], ['custos', 'Custos'], ['manut', 'Manutenção']];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <View style={styles.head}>
          <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={18} color={c.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}>{dbVehicle.plate}</Text>
            <Text style={{ fontSize: 12, color: c.muted }}>{dbVehicle.model || '—'}</Text>
          </View>
          <StatusPill status={(dbVehicle.status as any) || 'off'} />
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <LinearGradient colors={[c.heroFrom, c.heroTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.lg, padding: 18 }}>
            <Text style={{ fontFamily: font.displayBold, fontSize: 24, color: '#fff' }}>{dbVehicle.plate}</Text>
            <Text style={{ fontSize: 12.5, color: '#AEBFE8', marginTop: 2 }}>{dbVehicle.model || '—'}</Text>
            <View style={{ flexDirection: 'row', gap: 20, marginTop: 16 }}>
              <Info label="Hodômetro" value={odom} />
              <Info label="Status" value={dbVehicle.status || 'off'} />
            </View>
          </LinearGradient>
        </View>

        <View style={{ paddingHorizontal: spacing.lg, paddingTop: 16 }}>
          <View style={[styles.seg, { backgroundColor: c.surface2, borderColor: c.line }]}>
            {TABS.map(([k, label]) => {
              const on = k === tab;
              return (
                <Pressable key={k} onPress={() => setTab(k)} style={[styles.segBtn, on && { backgroundColor: c.surface }]}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {tab === 'tele' && (
          <>
            <SectionHeader title="Localização atual" action="Abrir mapa"
              onAction={() => router.push({ pathname: '/mapa', params: { id: dbVehicle.id, plate: dbVehicle.plate } } as any)} />
            {NATIVE_MAPS ? (
              <View style={{ marginHorizontal: spacing.lg }}>
                <Suspense fallback={<View style={{ height: 170, borderRadius: 16, backgroundColor: c.surface2 }} />}>
                  <FleetMap height={170} focusId={dbVehicle.id} />
                </Suspense>
              </View>
            ) : null}
            <Card style={{ marginHorizontal: spacing.lg, marginTop: 12 }}>
              <InfoRow icon="speedometer-outline" label="Hodômetro" value={odom} />
              <InfoRow icon="cellular-outline" label="Rastreador" value={dbVehicle.deviceId ? 'Vinculado' : 'Sem rastreador'} top />
            </Card>
          </>
        )}

        {tab === 'custos' && (
          <Card style={{ marginHorizontal: spacing.lg, marginTop: 12 }}>
            <EmptyState icon="analytics-outline" title="Sem dados de custo" subtitle="Os custos aparecem aqui quando houver viagens e abastecimentos registrados." />
          </Card>
        )}

        {tab === 'manut' && (
          <>
            <SectionHeader
              title="Histórico de manutenção"
              action={canDo('finance.edit') ? '+ Registrar' : undefined}
              onAction={canDo('finance.edit') ? () => setSheet(true) : undefined}
            />
            <Card style={{ marginHorizontal: spacing.lg }}>
              <EmptyState icon="construct-outline" title="Sem manutenções" subtitle="Registre manutenções para acompanhar o histórico do veículo." />
            </Card>
          </>
        )}
        <View style={{ height: 8 }} />
      </ResponsiveScroll>

      <EntrySheet kind={sheet ? 'despesa' : null} onClose={() => setSheet(false)} />
    </View>
  );
}

function MockVehicleDetail({ v, c, router, canDo, tab, setTab, sheet, setSheet }: any) {
  const signalLabel = v.signal >= 3 ? 'Forte' : v.signal > 0 ? 'Fraco' : 'Sem sinal';
  const TABS: ['tele' | 'custos' | 'manut', string][] = [['tele', 'Telemetria'], ['custos', 'Custos'], ['manut', 'Manutenção']];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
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

        <View style={{ paddingHorizontal: spacing.lg, paddingTop: 16 }}>
          <View style={[styles.seg, { backgroundColor: c.surface2, borderColor: c.line }]}>
            {TABS.map(([k, label]) => {
              const on = k === tab;
              return (
                <Pressable key={k} onPress={() => setTab(k)} style={[styles.segBtn, on && { backgroundColor: c.surface }]}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {tab === 'tele' && (
          <>
            <SectionHeader title="Localização atual" action="Abrir mapa"
              onAction={() => router.push({ pathname: '/mapa', params: { id: v.id, plate: v.plate } } as any)} />
            {NATIVE_MAPS ? (
              <View style={{ marginHorizontal: spacing.lg }}>
                <Suspense fallback={<View style={{ height: 170, borderRadius: 16, backgroundColor: c.surface2 }} />}>
                  <FleetMap height={170} focusId={v.id} demo />
                </Suspense>
                <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 6 }}>📍 {v.location}</Text>
              </View>
            ) : (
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
            )}
            <Card style={{ marginHorizontal: spacing.lg, marginTop: 12 }}>
              <InfoRow icon="person-outline" label="Motorista" value={v.driver} />
              <InfoRow icon="water-outline" label="Combustível" value={`${v.fuel}%`} top />
              <InfoRow icon="speedometer-outline" label="Velocidade" value={v.speed} top />
              <InfoRow icon="cellular-outline" label="Sinal M2M" value={signalLabel} top />
            </Card>
          </>
        )}

        {tab === 'custos' && (
          <>
            <View style={styles.grid}>
              <KpiCard label="Custo por km" value={v.costPerKm} trend="acima da média" />
              <KpiCard label="Consumo médio" value={v.consumption} trend="dentro do previsto" trendUp />
              <KpiCard label="Km no mês" value={v.kmMonth} />
              <KpiCard label="Custo total" value={v.totalCost} />
            </View>
            <SectionHeader title="Resumo" />
            <Card style={{ marginHorizontal: spacing.lg }}>
              <InfoRow icon="cash-outline" label="Custo total no mês" value={v.totalCost} />
              <InfoRow icon="trending-up-outline" label="Custo por km rodado" value={v.costPerKm} top />
              <InfoRow icon="leaf-outline" label="Consumo médio" value={v.consumption} top />
            </Card>
          </>
        )}

        {tab === 'manut' && (
          <>
            <SectionHeader
              title="Histórico de manutenção"
              action={canDo('finance.edit') ? '+ Registrar' : undefined}
              onAction={canDo('finance.edit') ? () => setSheet(true) : undefined}
            />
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
          </>
        )}
        <View style={{ height: 8 }} />
      </ResponsiveScroll>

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

function InfoRow({ icon, label, value, top }: { icon: any; label: string; value: string; top?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={[styles.irow, top && { borderTopColor: c.line, borderTopWidth: 1 }]}>
      <Ionicons name={icon} size={16} color={c.muted} />
      <Text style={{ flex: 1, fontFamily: font.body, fontSize: 13, color: c.muted }}>{label}</Text>
      <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{value}</Text>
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
  seg: { flexDirection: 'row', gap: 4, borderRadius: 12, borderWidth: 1, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  irow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 16 },
});
