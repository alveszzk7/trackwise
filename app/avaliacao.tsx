import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbListTrips, dbListDocuments, type DbTrip, type DbDocument } from '@/services/db';
import { rankDrivers, PILLAR_LABEL, type DriverEvaluation, type Grade, type Pillar, type DriverDocStatus } from '@/services/driverScore';
import { aiEnabled } from '@/services/aiConfig';
import { demoData } from '@/data/demo';
import { generateDriverInsight, type DriverInsight } from '@/services/ai';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

const GRADE: Record<Grade, { label: string; tone: 'good' | 'warn' | 'bad' }> = {
  excelente: { label: 'Excelente', tone: 'good' },
  bom: { label: 'Bom', tone: 'good' },
  atencao: { label: 'Atenção', tone: 'warn' },
  critico: { label: 'Crítico', tone: 'bad' },
};

const PILLARS: Pillar[] = ['seguranca', 'conformidade', 'eficiencia', 'resultado'];

/** Situação dos documentos por motorista: vencidos e a vencer (≤30 dias). */
function docStatusByDriver(docs: DbDocument[]): Record<string, DriverDocStatus> {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const soon = new Date(today); soon.setDate(soon.getDate() + 30);
  const out: Record<string, DriverDocStatus> = {};
  for (const doc of docs) {
    const name = doc.driver?.name?.trim();
    if (!name || !doc.dueDate) continue;
    const due = new Date(doc.dueDate);
    const s = (out[name] ??= { expired: 0, dueSoon: 0, total: 0 });
    s.total += 1;
    if (due < today) s.expired += 1;
    else if (due <= soon) s.dueSoon += 1;
  }
  return out;
}

export default function Avaliacao() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, canDo, demoMode } = useAuth();
  const allowed = canDo('analytics.drivers');

  const [trips, setTrips] = useState<DbTrip[] | null>(null);
  const [documents, setDocuments] = useState<DbDocument[]>([]);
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
    if (demoMode) { setTrips(demoData().trips as unknown as DbTrip[]); setLoading(false); setRefreshing(false); return; }
    if (!dbEnabled) { setTrips([]); setLoading(false); setRefreshing(false); return; }
    try {
      setTrips(await dbListTrips(200));
    } catch {
      setTrips([]);
    }
    // Documentos entram na nota (conformidade); falha aqui não derruba a tela.
    try {
      setDocuments(await dbListDocuments());
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [demoMode]);

  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed, load]);
  useLiveRefresh(load, allowed);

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
      undefined, // telemetria entra quando o rastreador estiver enviando
      demoMode ? demoData().documents : docStatusByDriver(documents),
    );
  }, [trips, documents, demoMode]);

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
                A nota vem de regras (segurança, conformidade, eficiência e resultado), não de opinião. Cada regra
                só pesa quando tem dado — quem não tem rastreador não é punido por isso. A nota vale a partir de 5 viagens.
              </Text>
            </Card>

            <SectionHeader title="Ranking" />
            {ranking.map((d, i) => {
              const g = GRADE[d.grade];
              const prov = d.provisional;
              const scoreColor = prov ? c.muted2 : tone(g.tone);
              const avail = d.factors.filter((f) => f.available);
              const pending = d.factors.filter((f) => !f.available);
              return (
                <Card key={d.driver} style={{ marginHorizontal: spacing.lg, marginBottom: 12, padding: 14 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={[styles.rank, { backgroundColor: c.surface2 }]}>
                      <Text style={{ fontFamily: font.display, fontSize: 15, color: c.muted }}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 15, color: c.text }}>{d.driver}</Text>
                      <Text style={{ fontSize: 11.5, color: c.muted }}>
                        {d.trips} viagens · {Math.round(d.km)} km{prov ? ' · nota firma após 5 viagens' : ''}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontFamily: font.display, fontSize: 26, color: scoreColor }}>{d.score}</Text>
                      {prov ? (
                        <View style={{ backgroundColor: c.surface2, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 }}>
                          <Text style={{ color: c.muted, fontFamily: font.bodyBold, fontSize: 10.5 }}>Em formação</Text>
                        </View>
                      ) : (
                        <View style={{ backgroundColor: toneSoft(g.tone), paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 }}>
                          <Text style={{ color: tone(g.tone), fontFamily: font.bodyBold, fontSize: 10.5 }}>{g.label}</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Fatores com dado, agrupados por pilar */}
                  {PILLARS.map((p) => {
                    const fs = avail.filter((f) => f.pillar === p);
                    if (!fs.length) return null;
                    return (
                      <View key={p} style={{ marginTop: 12 }}>
                        <Text style={{ fontSize: 10.5, color: c.muted2, fontFamily: font.bodyBold, letterSpacing: 0.4, marginBottom: 7, textTransform: 'uppercase' }}>
                          {PILLAR_LABEL[p]}
                        </Text>
                        <View style={{ gap: 9 }}>
                          {fs.map((f) => (
                            <View key={f.key}>
                              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text style={{ fontSize: 12, color: c.text, fontFamily: font.bodyBold }}>{f.label}</Text>
                                <Text style={{ fontSize: 11, color: c.muted }}>{f.detail}</Text>
                              </View>
                              <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2, overflow: 'hidden' }}>
                                <View style={{ width: `${Math.max(3, f.score)}%`, height: '100%', backgroundColor: barColor(f.score, c) }} />
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    );
                  })}

                  {/* Regras ainda sem dado (rastreador/cadastro) — resumo discreto */}
                  {pending.length > 0 && (
                    <View style={{ marginTop: 12, flexDirection: 'row', gap: 7, alignItems: 'flex-start' }}>
                      <Ionicons name="hourglass-outline" size={13} color={c.muted2} style={{ marginTop: 1 }} />
                      <Text style={{ flex: 1, fontSize: 11, color: c.muted2, lineHeight: 16 }}>
                        Aguardando dados: {pending.map((f) => f.label).join(' · ')}
                      </Text>
                    </View>
                  )}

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
                Avaliação em texto por IA (Gemini) desligada no momento.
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
