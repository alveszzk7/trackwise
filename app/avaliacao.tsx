import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbListTrips, type DbTrip } from '@/services/db';
import { rankDrivers, type DriverEvaluation, type Grade } from '@/services/driverScore';
import { aiEnabled } from '@/services/aiConfig';
import { generateDriverInsight, type DriverInsight } from '@/services/ai';

const GRADE: Record<Grade, { label: string; tone: 'good' | 'warn' | 'bad' }> = {
  excelente: { label: 'Excelente', tone: 'good' },
  bom: { label: 'Bom', tone: 'good' },
  atencao: { label: 'Atenção', tone: 'warn' },
  critico: { label: 'Crítico', tone: 'bad' },
};

export default function Avaliacao() {
  const { c } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const allowed = user?.role === 'admin' || user?.role === 'gestor';

  const [trips, setTrips] = useState<DbTrip[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [insights, setInsights] = useState<Record<string, DriverInsight | 'loading' | 'error'>>({});

  const askAi = useCallback(async (d: DriverEvaluation) => {
    setInsights((m) => ({ ...m, [d.driver]: 'loading' }));
    try {
      const out = await generateDriverInsight(d);
      setInsights((m) => ({ ...m, [d.driver]: out }));
    } catch {
      setInsights((m) => ({ ...m, [d.driver]: 'error' }));
    }
  }, []);

  const load = useCallback(async () => {
    if (!dbEnabled) { setTrips([]); setLoading(false); setRefreshing(false); return; }
    try {
      setTrips(await dbListTrips(200));
    } catch {
      setTrips([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed, load]);

  const ranking = useMemo<DriverEvaluation[]>(() => {
    if (!trips) return [];
    return rankDrivers(
      trips.map((t) => ({
        driver: t.driver?.name ?? null,
        origin: t.origin,
        destination: t.destination,
        distanceKm: t.distanceKm,
        freightValue: t.freightValue,
        tollCost: t.tollCost,
        otherCost: t.otherCost,
        fuelEntries_on_trip: t.fuelEntries_on_trip,
      })),
    );
  }, [trips]);

  const tone = (t: 'good' | 'warn' | 'bad') => (t === 'good' ? c.good : t === 'warn' ? '#C9860C' : c.bad);
  const toneSoft = (t: 'good' | 'warn' | 'bad') => (t === 'good' ? c.goodSoft : t === 'warn' ? c.amberSoft : c.badSoft);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}
      >
        <ScreenHeader
          eyebrow="DESEMPENHO"
          title="Avaliação de motoristas"
          subtitle="Nota por regras a partir das viagens reais"
          right={
            <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />

        {!allowed ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="lock-closed" title="Acesso restrito"
              subtitle="A avaliação de motoristas é visível apenas para Administrador e Gestor de Frota." />
          </Card>
        ) : loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : ranking.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState icon="podium-outline" title="Sem dados para avaliar"
              subtitle="Registre viagens com motorista e abastecimento para gerar a nota." />
          </Card>
        ) : (
          <>
            {/* Como a nota é calculada — transparência */}
            <Card style={{ marginHorizontal: spacing.lg, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Ionicons name="information-circle" size={18} color={c.primary} style={{ marginTop: 1 }} />
              <Text style={{ flex: 1, fontSize: 11.5, color: c.muted, lineHeight: 17 }}>
                A nota vem de regras (economia de diesel, eficiência de rota e margem dos fretes) — não de
                opinião. O fator de condução (velocidade, freadas) entra quando o rastreador estiver enviando dados.
              </Text>
            </Card>

            <SectionHeader title="Ranking" />
            {ranking.map((d, i) => {
              const g = GRADE[d.grade];
              return (
                <Card key={d.driver} style={{ marginHorizontal: spacing.lg, marginBottom: 12, padding: 14 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={[styles.rank, { backgroundColor: c.surface2 }]}>
                      <Text style={{ fontFamily: font.display, fontSize: 15, color: c.muted }}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 15, color: c.text }}>{d.driver}</Text>
                      <Text style={{ fontSize: 11.5, color: c.muted }}>{d.trips} viagens · {Math.round(d.km)} km</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontFamily: font.display, fontSize: 26, color: tone(g.tone) }}>{d.score}</Text>
                      <View style={{ backgroundColor: toneSoft(g.tone), paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 }}>
                        <Text style={{ color: tone(g.tone), fontFamily: font.bodyBold, fontSize: 10.5 }}>{g.label}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Fatores */}
                  <View style={{ marginTop: 12, gap: 9 }}>
                    {d.factors.map((f) => (
                      <View key={f.key}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Text style={{ fontSize: 12, color: f.available ? c.text : c.muted2, fontFamily: font.bodyBold }}>{f.label}</Text>
                          <Text style={{ fontSize: 11, color: c.muted }}>{f.detail}</Text>
                        </View>
                        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2, overflow: 'hidden' }}>
                          {f.available ? (
                            <View style={{ width: `${Math.max(3, f.score)}%`, height: '100%', backgroundColor: barColor(f.score, c) }} />
                          ) : null}
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Destaques */}
                  {d.flags.length > 0 && (
                    <View style={{ marginTop: 12, gap: 6 }}>
                      {d.flags.map((fl, k) => (
                        <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                          <Ionicons name="alert-circle" size={13} color="#C9860C" />
                          <Text style={{ fontSize: 11.5, color: c.muted, flex: 1 }}>{fl}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Avaliação por IA (Gemini) — só quando o servidor de IA estiver ligado */}
                  {aiEnabled && (
                    <View style={{ marginTop: 12, borderTopColor: c.line, borderTopWidth: 1, paddingTop: 12 }}>
                      {(() => {
                        const ins = insights[d.driver];
                        if (ins === 'loading') return <ActivityIndicator color={c.primary} />;
                        if (ins && ins !== 'error') {
                          return (
                            <View style={{ gap: 8 }}>
                              <Text style={{ fontSize: 12.5, color: c.text, lineHeight: 18 }}>{ins.resumo}</Text>
                              {ins.dicas.map((dica, k) => (
                                <View key={k} style={{ flexDirection: 'row', gap: 7 }}>
                                  <Ionicons name="bulb" size={13} color={c.primary} style={{ marginTop: 1 }} />
                                  <Text style={{ fontSize: 12, color: c.muted, flex: 1, lineHeight: 17 }}>{dica}</Text>
                                </View>
                              ))}
                            </View>
                          );
                        }
                        return (
                          <Pressable onPress={() => askAi(d)} accessibilityRole="button"
                            accessibilityLabel={`Avaliar ${d.driver} com IA`}
                            style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 40, borderRadius: 10, backgroundColor: c.primarySoft }, pressed && { opacity: 0.8 }]}>
                            <Ionicons name="sparkles" size={15} color={c.primary} />
                            <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12.5 }}>
                              {ins === 'error' ? 'Tentar de novo' : 'Avaliar com IA'}
                            </Text>
                          </Pressable>
                        );
                      })()}
                    </View>
                  )}
                </Card>
              );
            })}

            {!aiEnabled && (
              <Text style={{ textAlign: 'center', color: c.muted2, fontSize: 11, marginHorizontal: spacing.lg, marginBottom: 24 }}>
                Avaliação em texto por IA (Gemini) fica disponível quando o servidor estiver no ar.
              </Text>
            )}
          </>
        )}
      </ResponsiveScroll>
    </View>
  );
}

function barColor(score: number, c: any) {
  if (score >= 70) return c.good;
  if (score >= 50) return '#C9860C';
  return c.bad;
}

const styles = StyleSheet.create({
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rank: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
