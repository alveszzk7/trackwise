import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, ScreenHeader, SectionHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbMyTrips } from '@/services/db';
import { demoData } from '@/data/demo';
import { loadActiveTrip } from '@/services/activeTrip';
import { geocodeCities } from '@/services/geoCache';
import { dayLabel, isoDate } from '@/services/cash';
import { byMonth, cityKey, inPeriod, summarize, type HistTrip, type Period } from '@/services/tripHistory';
import type { CityPin } from '@/components/CitiesMap';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

const NATIVE_MAPS = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const CitiesMap = lazy(() => import('@/components/CitiesMap'));

const PERIODS: [Period, string][] = [['mes', 'Este mês'], ['3m', '3 meses'], ['ano', '12 meses'], ['tudo', 'Tudo']];
const kmFmt = (n: number) => `${Math.round(n).toLocaleString('pt-BR')} km`;

/** Histórico do motorista: por onde passou, quantos km, linha do tempo por mês. */
export default function MinhasViagens() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, demoMode } = useAuth();
  const [trips, setTrips] = useState<HistTrip[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>('tudo');
  const [pins, setPins] = useState<CityPin[]>([]);
  const today = isoDate(new Date());

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      let list: HistTrip[];
      if (demoMode) {
        // Demonstração: as viagens do motorista fictício "João Pereira".
        list = demoData().trips.filter((t) => t.driver.name === 'João Pereira')
          .map((t) => ({ id: t.id, date: t.date, origin: t.origin, destination: t.destination, distanceKm: t.distanceKm, plate: t.vehicle.plate }));
      } else if (dbEnabled) {
        list = (await dbMyTrips(500)).map((t) => ({
          id: t.id, date: String(t.date).slice(0, 10), origin: t.origin, destination: t.destination, distanceKm: t.distanceKm, plate: t.vehicle?.plate ?? null,
        }));
      } else list = [];
      // A viagem em andamento aparece no topo.
      const active = await loadActiveTrip(`${user.companyId}:${user.email.toLowerCase()}`);
      if (active) list = [{ id: 'active', date: isoDate(new Date(active.startedAt)), origin: active.origin, destination: active.destination, distanceKm: active.gpsKm, plate: active.plate, active: true }, ...list];
      setTrips(list);
    } catch {
      setError('Não foi possível carregar suas viagens. Verifique a internet.');
      setTrips((t) => t ?? []);
    } finally {
      setRefreshing(false);
    }
  }, [user, demoMode]);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLiveRefresh(load);

  const shown = useMemo(() => inPeriod(trips ?? [], period, today), [trips, period, today]);
  const sum = useMemo(() => summarize(shown), [shown]);
  const months = useMemo(() => byMonth(shown), [shown]);

  // Pinos do mapa: até 40 cidades mais visitadas no período.
  useEffect(() => {
    let alive = true;
    const top = sum.cities.slice(0, 40);
    if (!top.length) { setPins([]); return; }
    geocodeCities(top.map((x) => x.label)).then((coords) => {
      if (!alive) return;
      setPins(top.filter((x) => coords[x.label]).map((x) => ({ label: x.label, at: coords[x.label], visits: x.visits })));
    });
    return () => { alive = false; };
  }, [sum.cities]);

  const maxVisits = Math.max(1, ...sum.cities.map((x) => x.visits));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader
          eyebrow={demoMode ? 'MOTORISTA · DEMONSTRAÇÃO' : 'MOTORISTA'}
          title="Minhas viagens"
          subtitle="Por onde você passou, mês a mês"
          right={
            <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 12 }}>
          {PERIODS.map(([p, label]) => {
            const on = p === period;
            return (
              <Pressable key={p} onPress={() => setPeriod(p)} accessibilityRole="button" accessibilityState={{ selected: on }}
                style={[styles.chip, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface }]}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted }}>{label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {trips === null ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : shown.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="map-outline" title={error ? 'Sem conexão' : 'Nenhuma viagem por aqui'}
              subtitle={error ?? (period === 'tudo' ? 'Toque em "Iniciar viagem" na tela inicial e ela aparece aqui.' : 'Nenhuma viagem neste período.')}
              actionLabel={!error && period === 'tudo' ? 'Iniciar viagem' : undefined}
              onAction={!error && period === 'tudo' ? () => router.push('/viagem') : undefined} />
          </Card>
        ) : (
          <>
            {/* Resumo */}
            <View style={styles.grid}>
              <Tile icon="map-outline" label="Viagens" value={String(sum.count)} c={c} />
              <Tile icon="speedometer-outline" label="Rodados" value={kmFmt(sum.km)} c={c} />
              <Tile icon="business-outline" label="Cidades" value={String(sum.cities.length)} c={c} />
              <Tile icon="flag-outline" label="Estados" value={String(sum.states.length)} c={c} sub={sum.states.join(' · ')} />
            </View>

            {/* Mapa das cidades */}
            {NATIVE_MAPS && pins.length > 0 ? (
              <>
                <SectionHeader title="Seu mapa" />
                <Card style={{ marginHorizontal: spacing.lg, overflow: 'hidden', padding: 0 }}>
                  <Suspense fallback={<View style={{ height: 240, backgroundColor: c.surface2 }} />}>
                    <CitiesMap pins={pins} />
                  </Suspense>
                </Card>
              </>
            ) : null}

            {/* Cidades mais visitadas */}
            <SectionHeader title="Cidades que você mais passou" />
            <Card style={{ marginHorizontal: spacing.lg, padding: 14, gap: 10 }}>
              {sum.cities.slice(0, 8).map((x, i) => (
                <View key={x.label}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ width: 18, color: c.muted2, fontFamily: font.bodyBold, fontSize: 12 }}>{i + 1}</Text>
                    <Text style={{ flex: 1, color: c.text, fontFamily: font.bodyBold, fontSize: 13 }} numberOfLines={1}>{x.label}</Text>
                    <Text style={{ color: c.muted, fontSize: 11.5 }}>{x.visits}× · última {dayLabel(x.lastDate)}</Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: c.surface2 }]}>
                    <View style={{ width: `${(x.visits / maxVisits) * 100}%`, height: '100%', borderRadius: 3, backgroundColor: c.primary }} />
                  </View>
                </View>
              ))}
            </Card>

            {/* Linha do tempo */}
            {months.map((m) => (
              <View key={m.ym}>
                <SectionHeader title={`${m.label} · ${m.trips.length} viage${m.trips.length === 1 ? 'm' : 'ns'} · ${kmFmt(m.km)}`} />
                <Card style={{ marginHorizontal: spacing.lg }}>
                  {m.trips.map((t, i) => (
                    <Pressable key={t.id} disabled={!t.active} onPress={() => router.push('/viagem')}
                      style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                      <View style={[styles.dayBox, { backgroundColor: t.active ? c.goodSoft : c.surface2 }]}>
                        {t.active ? <Ionicons name="navigate" size={16} color={c.good} />
                          : <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: c.text, textAlign: 'center' }}>{dayLabel(t.date).replace(' ', '\n')}</Text>}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }} numberOfLines={1}>
                          {cityKey(t.origin).split(',')[0]} → {cityKey(t.destination)}
                        </Text>
                        <Text style={{ fontSize: 11, color: t.active ? c.good : c.muted, marginTop: 2 }}>
                          {t.active ? 'Em andamento · toque para abrir o mapa' : `${kmFmt(t.distanceKm)}${t.plate ? ` · ${t.plate}` : ''}`}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </Card>
              </View>
            ))}
            <View style={{ height: 16 }} />
          </>
        )}
      </ResponsiveScroll>
    </View>
  );
}

function Tile({ icon, label, value, sub, c }: { icon: any; label: string; value: string; sub?: string; c: any }) {
  return (
    <Card style={{ flexGrow: 1, flexBasis: '45%', padding: 14, gap: 4 }}>
      <Ionicons name={icon} size={17} color={c.primary} />
      <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 11, color: c.muted, fontFamily: font.bodyBold }}>{label}</Text>
      {sub ? <Text style={{ fontSize: 10.5, color: c.muted2 }} numberOfLines={1}>{sub}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: spacing.lg },
  track: { height: 5, borderRadius: 3, marginTop: 6, marginLeft: 26, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  dayBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
