import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbListTrips, type DbTrip } from '@/services/db';
import { rankVehicleProfit, fleetProfitTotals, type ProfitTrip } from '@/services/vehicleProfit';
import { brl } from '@/services/projections';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

export default function Rentabilidade() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, canDo } = useAuth();
  const allowed = canDo('analytics.profit');

  const [trips, setTrips] = useState<DbTrip[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!dbEnabled) { setTrips([]); setLoading(false); setRefreshing(false); return; }
    try { setTrips(await dbListTrips(300)); } catch { setTrips([]); } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed, load]);
  useLiveRefresh(load, allowed);

  const ranking = useMemo(() => {
    if (!trips) return [];
    const pt: ProfitTrip[] = trips.map((t) => ({
      vehiclePlate: t.vehicle?.plate ?? null,
      distanceKm: t.distanceKm, freightValue: t.freightValue, tollCost: t.tollCost, otherCost: t.otherCost,
      fuelEntries_on_trip: t.fuelEntries_on_trip,
    }));
    return rankVehicleProfit(pt);
  }, [trips]);
  const totals = fleetProfitTotals(ranking);

  const maxAbs = Math.max(1, ...ranking.map((v) => Math.abs(v.margin)));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader
          eyebrow="RESULTADO" title="Rentabilidade" subtitle="Quanto cada caminhão lucra ou dá prejuízo"
          right={
            <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />

        {!allowed ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="lock-closed" title="Acesso restrito" subtitle="A rentabilidade é visível apenas para Administrador e Gestor de Frota." />
          </Card>
        ) : loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : ranking.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="podium-outline" title="Sem dados" subtitle="Registre viagens com veículo e abastecimento para ver o resultado por caminhão." />
          </Card>
        ) : (
          <>
            {/* Resultado da frota */}
            <View style={{ paddingHorizontal: spacing.lg }}>
              <Card style={{ padding: 16 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: c.muted }}>RESULTADO DA FROTA</Text>
                <Text style={{ fontFamily: font.displayBold, fontSize: 28, color: totals.margin >= 0 ? c.good : c.bad, marginTop: 2 }}>
                  {brl(totals.margin)}
                </Text>
                <Text style={{ fontSize: 12, color: c.muted, marginTop: 2 }}>
                  {brl(totals.revenue)} receita · {totals.marginPct.toFixed(0)}% de margem
                </Text>
                <View style={{ flexDirection: 'row', gap: 18, marginTop: 12 }}>
                  <Mini c={c} label="Lucrativos" value={String(totals.profitable)} fg={c.good} />
                  <Mini c={c} label="No prejuízo" value={String(totals.unprofitable)} fg={c.bad} />
                  <Mini c={c} label="Veículos" value={String(totals.vehicles)} fg={c.text} />
                </View>
              </Card>
            </View>

            <SectionHeader title="Por veículo" />
            {ranking.map((v, i) => {
              const pos = v.margin >= 0;
              const barW = Math.max(4, (Math.abs(v.margin) / maxAbs) * 100);
              return (
                <Card key={v.plate} style={{ marginHorizontal: spacing.lg, marginBottom: 10, padding: 14 }}>
                  <View accessible accessibilityLabel={`${i + 1}º ${v.plate}, margem ${brl(v.margin)}, ${v.trips} viagens`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={[styles.rank, { backgroundColor: c.surface2 }]}>
                      <Text style={{ fontFamily: font.display, fontSize: 14, color: c.muted }}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: c.text }}>{v.plate}</Text>
                      <Text style={{ fontSize: 11.5, color: c.muted }}>{v.trips} viagens · {Math.round(v.km)} km · {brl(v.costPerKm)}/km</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontFamily: font.displayBold, fontSize: 17, color: pos ? c.good : c.bad }}>{brl(v.margin)}</Text>
                      <Text style={{ fontSize: 11, color: c.muted }}>{v.marginPct.toFixed(0)}% margem</Text>
                    </View>
                  </View>

                  {/* barra receita x custo */}
                  <View style={{ marginTop: 10, height: 6, borderRadius: 3, backgroundColor: c.surface2, overflow: 'hidden' }}>
                    <View style={{ width: `${barW}%`, height: '100%', backgroundColor: pos ? c.good : c.bad }} />
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                    <Text style={{ fontSize: 11, color: c.muted }}>Receita {brl(v.revenue)}</Text>
                    <Text style={{ fontSize: 11, color: c.muted }}>Custo {brl(v.totalCost)}</Text>
                  </View>
                  {v.hasEstimatedFuel && (
                    <Text style={{ fontSize: 10.5, color: '#C9860C', marginTop: 6 }}>⚠ inclui diesel estimado — registre o abastecimento para o número exato</Text>
                  )}
                </Card>
              );
            })}
            <View style={{ height: 24 }} />
          </>
        )}
      </ResponsiveScroll>
    </View>
  );
}

function Mini({ c, label, value, fg }: { c: any; label: string; value: string; fg: string }) {
  return (
    <View>
      <Text style={{ fontFamily: font.display, fontSize: 18, color: fg }}>{value}</Text>
      <Text style={{ fontSize: 10.5, color: c.muted }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rank: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
