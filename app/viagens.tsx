import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { dbEnabled, dbListTrips, dbListFuelEntries, type DbTrip, type DbFuelEntry } from '@/services/db';
import { tripMargin, tripsSummary, avgFuelCostPerKm } from '@/services/fleetMetrics';
import { brl, brlK } from '@/services/projections';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDate = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return m ? `${String(d).padStart(2, '0')} ${MONTHS[m - 1]}` : iso;
};

export default function Viagens() {
  const { c } = useTheme();
  const router = useRouter();
  const [trips, setTrips] = useState<DbTrip[] | null>(null);
  const [fuels, setFuels] = useState<DbFuelEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sheet, setSheet] = useState<EntryKind | null>(null);

  const load = useCallback(async () => {
    if (!dbEnabled) { setTrips([]); setLoading(false); return; }
    try {
      const [t, f] = await Promise.all([dbListTrips(50), dbListFuelEntries(100)]);
      setTrips(t);
      setFuels(f);
    } catch {
      setTrips([]); // offline / sem sessão: mostra estado vazio em vez de quebrar
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useLiveRefresh(load);

  // Custo de diesel por km apurado da frota — usado só para ESTIMAR viagens
  // que ainda não têm abastecimento vinculado.
  const fuelPerKm = avgFuelCostPerKm(fuels);
  const list = trips ?? [];
  const summary = tripsSummary(list, fuelPerKm);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />
        }
      >
        <ScreenHeader
          eyebrow="RESULTADO"
          title="Viagens"
          subtitle="Quanto cada frete realmente deu"
          right={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => router.push('/importar-cte' as any)}
                accessibilityRole="button"
                accessibilityLabel="Importar CT-e"
                hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}
              >
                <Ionicons name="cloud-upload-outline" size={17} color={c.text} />
              </Pressable>
              <Pressable
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
                hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}
              >
                <Ionicons name="close" size={18} color={c.text} />
              </Pressable>
            </View>
          }
        />

        {loading ? (
          <View style={{ paddingTop: 60, alignItems: 'center' }}>
            <ActivityIndicator color={c.primary} />
          </View>
        ) : list.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState
              icon="map-outline"
              title="Nenhuma viagem registrada"
              subtitle="Registre um frete com valor e pedágio para ver a margem real, o custo por km e o lucro de cada viagem."
              actionLabel="Registrar viagem"
              onAction={() => setSheet('viagem')}
            />
          </Card>
        ) : (
          <>
            {/* Consolidado do período */}
            <Card style={{ marginHorizontal: spacing.lg, padding: 16 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: c.muted }}>
                {summary.trips} VIAGEM(NS) · {summary.km.toLocaleString('pt-BR')} KM
              </Text>
              <Text style={{ fontFamily: font.displayBold, fontSize: 28, color: summary.margin >= 0 ? c.good : c.bad, marginTop: 4 }}>
                {brl(summary.margin)}
              </Text>
              <Text style={{ fontSize: 12, color: c.muted }}>
                lucro · margem de {summary.marginPct.toFixed(1).replace('.', ',')}%
              </Text>

              <View style={[styles.split, { borderTopColor: c.line }]}>
                <Cell label="Receita" value={brlK(summary.revenue)} color={c.text} />
                <View style={[styles.div, { backgroundColor: c.line }]} />
                <Cell label="Custo" value={brlK(summary.totalCost)} color={c.bad} />
                <View style={[styles.div, { backgroundColor: c.line }]} />
                <Cell label="Custo/km" value={brl(summary.costPerKm)} color={c.text} />
                <View style={[styles.div, { backgroundColor: c.line }]} />
                <Cell label="R$/km" value={brl(summary.revenuePerKm)} color={c.primary} />
              </View>
            </Card>

            <SectionHeader title="Por viagem" action="Registrar" onAction={() => setSheet('viagem')} />
            <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
              {list.map((t, i) => {
                const m = tripMargin(t, fuelPerKm);
                const good = m.margin >= 0;
                return (
                  <View key={t.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }} numberOfLines={1}>
                        {t.origin} → {t.destination}
                      </Text>
                      <Text style={{ fontSize: 11, color: c.muted, marginTop: 2 }}>
                        {fmtDate(t.date)} · {Math.round(t.distanceKm).toLocaleString('pt-BR')} km
                        {t.vehicle?.plate ? ` · ${t.vehicle.plate}` : ''}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                        <Tag text={`frete ${brlK(m.revenue)}`} bg={c.surface2} fg={c.muted} />
                        <Tag text={`diesel ${brlK(m.fuelCost)}`} bg={c.surface2} fg={c.muted} />
                        {m.fuelSource !== 'real' ? (
                          <Tag
                            text={m.fuelSource === 'estimado' ? 'diesel estimado' : 'sem abastecimento'}
                            bg={c.amberSoft}
                            fg="#9a6a00"
                          />
                        ) : null}
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                      <Text style={{ fontFamily: font.display, fontSize: 15, color: good ? c.good : c.bad }}>
                        {good ? '+' : ''}{brlK(m.margin)}
                      </Text>
                      <Text style={{ fontSize: 10.5, color: good ? c.good : c.bad, fontFamily: font.bodyBold }}>
                        {m.marginPct.toFixed(0)}% margem
                      </Text>
                      <Text style={{ fontSize: 10, color: c.muted2, marginTop: 2 }}>
                        {brl(m.costPerKm)}/km
                      </Text>
                    </View>
                  </View>
                );
              })}
            </Card>

            {fuelPerKm > 0 ? (
              <Text style={{ fontSize: 11, color: c.muted2, textAlign: 'center', paddingHorizontal: spacing.xl, paddingTop: 10, lineHeight: 16 }}>
                Diesel estimado usa {brl(fuelPerKm)}/km, apurado dos seus abastecimentos (tanque a tanque).
              </Text>
            ) : null}
          </>
        )}

        <View style={{ height: 16 }} />
      </ResponsiveScroll>

      <EntrySheet kind={sheet} onClose={() => { setSheet(null); load(); }} />
    </View>
  );
}

function Cell({ label, value, color }: { label: string; value: string; color: string }) {
  const { c } = useTheme();
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={`${label}: ${value}`} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text style={{ fontFamily: font.display, fontSize: 13, color }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 9.5, color: c.muted, fontFamily: font.bodyBold }}>{label}</Text>
    </View>
  );
}

function Tag({ text, bg, fg }: { text: string; bg: string; fg: string }) {
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 }}>
      <Text style={{ fontSize: 10, color: fg, fontFamily: font.bodyBold }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  split: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, marginTop: 14, paddingTop: 14 },
  div: { width: 1, height: 26 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 16 },
});
