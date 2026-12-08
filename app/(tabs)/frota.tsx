import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, StatusPill, ScreenHeader, EmptyState } from '@/components/ui';
import { TruckIcon } from '@/components/TruckIcon';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { SkeletonList } from '@/components/Skeleton';
import { EntrySheet } from '@/components/EntrySheet';
import { useReady } from '@/hooks/useReady';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbListVehicles, type DbVehicle } from '@/services/db';
import { vehicles as mockVehicles, type VehicleStatus } from '@/data/mock';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

const MGMT_KEY = '@trackwise/frotaMgmtLayout';

type DisplayVehicle = {
  id: string;
  plate: string;
  model: string;
  status: VehicleStatus;
  odometerKm: string;
  driver: string;
};

function toDisplay(v: DbVehicle): DisplayVehicle {
  return {
    id: v.id,
    plate: v.plate,
    model: v.model || '—',
    status: (v.status as VehicleStatus) || 'off',
    odometerKm: v.odometerKm ? `${Math.round(v.odometerKm).toLocaleString('pt-BR')} km` : '—',
    driver: '—',
  };
}

const FILTERS: { label: string; match: VehicleStatus | 'all' }[] = [
  { label: 'Todos', match: 'all' },
  { label: 'Rodando', match: 'on' },
  { label: 'Manutenção', match: 'mn' },
];

export default function Frota() {
  const { c } = useTheme();
  const router = useRouter();
  const { demoMode } = useAuth();
  const [filter, setFilter] = useState<VehicleStatus | 'all'>('all');
  const [sheet, setSheet] = useState(false);
  const [dbVehicles, setDbVehicles] = useState<DisplayVehicle[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const ready = useReady();

  const [mgmtLayout, setMgmtLayout] = useState<'faixa' | 'grade'>('faixa');
  useEffect(() => {
    AsyncStorage.getItem(MGMT_KEY).then((v) => { if (v === 'grade' || v === 'faixa') setMgmtLayout(v); }).catch(() => {});
  }, []);
  const toggleMgmt = () => {
    const next = mgmtLayout === 'faixa' ? 'grade' : 'faixa';
    setMgmtLayout(next);
    AsyncStorage.setItem(MGMT_KEY, next).catch(() => {});
  };

  const load = useCallback(async () => {
    if (demoMode) { setDbVehicles(null); setRefreshing(false); return; }
    if (!dbEnabled) { setDbVehicles([]); setRefreshing(false); return; }
    try {
      const rows = await dbListVehicles();
      setDbVehicles(rows.map(toDisplay));
    } catch {
      setDbVehicles([]);
    } finally {
      setRefreshing(false);
    }
  }, [demoMode]);

  useEffect(() => { load(); }, [load]);
  useLiveRefresh(load);

  const vehicles = demoMode
    ? mockVehicles
    : (dbVehicles ?? []);

  const list = useMemo(
    () => (filter === 'all' ? vehicles : vehicles.filter((v) => v.status === filter)),
    [filter, vehicles],
  );

  const inMaintenance = useMemo(() => vehicles.filter((v) => v.status === 'mn').length, [vehicles]);
  const subtitle = `${vehicles.length} ${vehicles.length === 1 ? 'veículo' : 'veículos'}${
    inMaintenance > 0 ? ` · ${inMaintenance} em manutenção` : ''
  }`;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader eyebrow={demoMode ? 'FROTA · DEMONSTRAÇÃO' : 'FROTA'} title="Frota" subtitle={subtitle}
          right={
            <Pressable style={[styles.addBtn, { backgroundColor: c.primary }]} onPress={() => setSheet(true)}>
              <Ionicons name="add" size={15} color="#fff" />
              <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12 }}>Veículo</Text>
            </Pressable>
          } />

        <View style={{ paddingHorizontal: spacing.lg, paddingTop: 8 }}>
          <View style={{ flexDirection: 'row', backgroundColor: c.surface2, borderColor: c.line, borderWidth: 1, borderRadius: 12, padding: 3, gap: 3 }}>
            {FILTERS.map((f) => {
              const on = f.match === filter;
              return (
                <Pressable key={f.label} onPress={() => setFilter(f.match)} style={{ flex: 1, paddingVertical: 6, borderRadius: 9, backgroundColor: on ? c.surface : 'transparent', alignItems: 'center' }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: on ? c.primary : c.muted }}>{f.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, marginTop: 12 }}>
          <Text style={{ flex: 1, fontSize: 11, letterSpacing: 1, color: c.muted2, fontFamily: font.bodyBold }}>GESTÃO</Text>
          <Pressable onPress={toggleMgmt} hitSlop={8} accessibilityRole="button"
            accessibilityLabel={`Alternar layout dos atalhos para ${mgmtLayout === 'faixa' ? 'grade' : 'faixa'}`}
            style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 5 }, pressed && { opacity: 0.6 }]}>
            <Ionicons name={mgmtLayout === 'faixa' ? 'grid-outline' : 'swap-horizontal'} size={14} color={c.muted} />
            <Text style={{ fontSize: 11, color: c.muted, fontFamily: font.bodyBold }}>{mgmtLayout === 'faixa' ? 'Grade' : 'Faixa'}</Text>
          </Pressable>
        </View>

        {mgmtLayout === 'faixa' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }} contentContainerStyle={{ gap: 10, paddingHorizontal: spacing.lg }}>
            <MgmtTile icon="cash" label="Rentabilidade" wide onPress={() => router.push('/rentabilidade' as any)} />
            <MgmtTile icon="construct" label="Manutenção" wide onPress={() => router.push('/manutencao' as any)} />
            <MgmtTile icon="ribbon" label="Avaliação" wide onPress={() => router.push('/avaliacao' as any)} />
            <MgmtTile icon="document-text" label="Documentos" wide onPress={() => router.push('/documentos' as any)} />
          </ScrollView>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: spacing.lg, marginTop: 8 }}>
            <MgmtTile icon="cash" label="Rentabilidade" onPress={() => router.push('/rentabilidade' as any)} />
            <MgmtTile icon="construct" label="Manutenção" onPress={() => router.push('/manutencao' as any)} />
            <MgmtTile icon="ribbon" label="Avaliação" onPress={() => router.push('/avaliacao' as any)} />
            <MgmtTile icon="document-text" label="Documentos" onPress={() => router.push('/documentos' as any)} />
          </View>
        )}

        {!ready ? (
          <View style={{ marginHorizontal: spacing.lg, marginTop: 14 }}><SkeletonList rows={5} /></View>
        ) : list.length === 0 ? (
          <View style={{ marginHorizontal: spacing.lg, marginTop: 14 }}>
            <Card>
              <EmptyState icon="bus-outline" title="Nenhum veículo" subtitle={demoMode ? 'Ajuste o filtro ou cadastre um novo veículo na frota.' : 'Cadastre o primeiro veículo da frota.'} actionLabel="Cadastrar veículo" onAction={() => setSheet(true)} />
            </Card>
          </View>
        ) : demoMode ? (
          <Card style={{ marginHorizontal: spacing.lg, marginTop: 14 }}>
            {(list as typeof mockVehicles).map((v, i) => {
              const fuelColor = v.fuel <= 35 ? c.bad : v.fuel <= 60 ? c.amber : c.good;
              return (
                <Pressable key={v.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push(`/veiculo/${v.id}`)}>
                  <View style={styles.rowTop}>
                    <View style={[styles.icon, { backgroundColor: c.primarySoft }]}>
                      <TruckIcon size={24} color={c.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}</Text>
                      <Text style={{ fontSize: 11, color: c.muted }} numberOfLines={1}>{v.model} · {v.kmMonth} km</Text>
                    </View>
                    <StatusPill status={v.status} />
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="person-outline" size={13} color={c.muted2} />
                    <Text style={[styles.metaTxt, { color: c.muted }]} numberOfLines={1}>{v.driver}</Text>
                    <Ionicons name="location-outline" size={13} color={c.muted2} style={{ marginLeft: 6 }} />
                    <Text style={[styles.metaTxt, { flex: 1, color: c.muted }]} numberOfLines={1}>{v.location}</Text>
                    <Ionicons name="speedometer-outline" size={13} color={c.muted2} />
                    <Text style={[styles.metaTxt, { color: c.muted }]}>{v.speed}</Text>
                  </View>
                  <View style={styles.fuelRow}>
                    <Ionicons name="water-outline" size={13} color={fuelColor} />
                    <View style={[styles.fuelTrack, { backgroundColor: c.surface2 }]}>
                      <View style={{ width: `${v.fuel}%`, height: '100%', borderRadius: 4, backgroundColor: fuelColor }} />
                    </View>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: c.text, width: 34, textAlign: 'right' }}>{v.fuel}%</Text>
                  </View>
                </Pressable>
              );
            })}
          </Card>
        ) : (
          <Card style={{ marginHorizontal: spacing.lg, marginTop: 14 }}>
            {(list as DisplayVehicle[]).map((v, i) => (
              <Pressable key={v.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push(`/veiculo/${v.id}`)}>
                <View style={styles.rowTop}>
                  <View style={[styles.icon, { backgroundColor: c.primarySoft }]}>
                    <TruckIcon size={24} color={c.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}</Text>
                    <Text style={{ fontSize: 11, color: c.muted }} numberOfLines={1}>{v.model}</Text>
                  </View>
                  <StatusPill status={v.status} />
                </View>
                <View style={styles.metaRow}>
                  <Ionicons name="speedometer-outline" size={13} color={c.muted2} />
                  <Text style={[styles.metaTxt, { color: c.muted }]}>{v.odometerKm}</Text>
                </View>
              </Pressable>
            ))}
          </Card>
        )}
      </ResponsiveScroll>

      <EntrySheet kind={sheet ? 'veiculo' : null} onClose={() => setSheet(false)} />
    </View>
  );
}

function MgmtTile({ icon, label, onPress, wide }: { icon: any; label: string; onPress: () => void; wide?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => [styles.mgmtTile, wide ? { width: 104 } : { flexBasis: '47%', flexGrow: 1 }, { backgroundColor: c.surface, borderColor: c.line }, pressed && { opacity: 0.75 }]}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={19} color={c.primary} />
      </View>
      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: c.text }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: 6 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  mgmtTile: { borderWidth: 1, borderRadius: 16, paddingVertical: 13, alignItems: 'center', gap: 8 },
  row: { paddingVertical: 13, paddingHorizontal: 16, gap: 9 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaTxt: { fontSize: 10.5, fontFamily: font.body },
  fuelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fuelTrack: { flex: 1, height: 6, borderRadius: 4, overflow: 'hidden' },
});
