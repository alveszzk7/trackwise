import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ActivityIndicator, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, EmptyState } from '@/components/ui';
import { Donut, CashflowChart } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { SkeletonCard, SkeletonList } from '@/components/Skeleton';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { useEntries } from '@/context/EntriesContext';
import { useDemoGuard } from '@/hooks/useDemoGuard';
import { demoData } from '@/data/demo';
import { useAuth } from '@/context/AuthContext';
import { dbEnabled, dbListFinanceEntries, dbListPayables } from '@/services/db';
import { brl, brlK } from '@/services/projections';
import { exportFinanceReport } from '@/services/report';
import {
  addMonths, balanceUntil, brDate, categoryBreakdown, changePct, fromDbEntry, fromDbPayable, fromLocalEntry, groupByDay, txTime,
  isoDate, monthLabel, monthOf, monthlySeries, payablesSummary, plateFromNote, summarizeMonth,
  type CashPayable, type CashTx,
} from '@/services/cash';
import { useLiveRefresh } from '@/hooks/useLiveRefresh';

type Filter = 'todas' | 'entradas' | 'saidas';
const PAGE = 30;

export default function Caixa() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, canDo, demoMode } = useAuth();
  const { entries, dbRev, syncError } = useEntries();
  const canEdit = canDo('finance.edit');
  const guard = useDemoGuard();

  const today = isoDate(new Date());
  const thisMonth = monthOf(today);
  const [ym, setYm] = useState(thisMonth);

  const [dbTx, setDbTx] = useState<CashTx[]>([]);
  const [payables, setPayables] = useState<CashPayable[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sheet, setSheetRaw] = useState<EntryKind | null>(null);
  const setSheet = (k: EntryKind) => guard(() => setSheetRaw(k));
  const [toast, setToast] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('todas');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [exporting, setExporting] = useState(false);

  // Lê tudo do banco: lançamentos e contas. Sem banco = vazio (nada de exemplo).
  const load = useCallback(async () => {
    if (demoMode) {
      // Demonstração (logins de teste): dados fictícios em memória, nada do banco.
      const d = demoData();
      setDbTx(d.txs);
      setPayables(d.payables);
      setError(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (!dbEnabled) { setLoading(false); setRefreshing(false); return; }
    setError(null);
    try {
      const [rows, ps] = await Promise.all([dbListFinanceEntries(2000), dbListPayables(500)]);
      setDbTx(rows.map(fromDbEntry));
      setPayables(ps.map(fromDbPayable));
    } catch {
      setError('Não foi possível carregar o caixa. Verifique a internet e puxe para atualizar.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [demoMode]);

  useEffect(() => { load(); }, [load, dbRev]);
  useLiveRefresh(load);

  // Lançamentos feitos offline ainda na fila do aparelho entram na conta na hora.
  const allTx = useMemo<CashTx[]>(
    () => [...entries.map(fromLocalEntry), ...dbTx],
    [entries, dbTx],
  );

  const month = useMemo(() => summarizeMonth(allTx, ym), [allTx, ym]);
  const prev = useMemo(() => summarizeMonth(allTx, addMonths(ym, -1)), [allTx, ym]);
  const balance = useMemo(() => balanceUntil(allTx, ym), [allTx, ym]);
  const series = useMemo(() => monthlySeries(allTx, ym, 6), [allTx, ym]);
  const hasSeries = series.some((p) => p.inc > 0 || p.exp > 0);
  const cats = useMemo(() => categoryBreakdown(allTx, ym), [allTx, ym]);
  const pay = useMemo(() => payablesSummary(payables, today), [payables, today]);
  const resultDelta = changePct(month.result, prev.result);
  const isCurrent = ym === thisMonth;
  const forecast = balance + pay.monthToReceive - pay.monthToPay;

  const monthTx = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allTx.filter((t) => {
      if (monthOf(t.date) !== ym) return false;
      if (filter === 'entradas' && t.kind !== 'receita') return false;
      if (filter === 'saidas' && t.kind !== 'despesa') return false;
      if (!term) return true;
      return [t.category, t.note ?? ''].some((v) => v.toLowerCase().includes(term));
    });
  }, [allTx, ym, filter, q]);
  const shown = monthTx.slice(0, limit);
  const days = useMemo(() => groupByDay(shown, today), [shown, today]);

  useEffect(() => { setLimit(PAGE); }, [ym, filter, q]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const doExport = async () => {
    setExporting(true);
    try {
      await exportFinanceReport({ ym, txs: allTx, payables, today, companyName: demoMode ? 'DEMONSTRAÇÃO (dados fictícios)' : user?.companyName });
    } catch {
      Alert.alert('Ops', 'Não foi possível gerar o relatório.');
    } finally {
      setExporting(false);
    }
  };

  const closeSheet = (msg?: string) => {
    setSheetRaw(null);
    if (msg) { setToast(msg); load(); } // contas não passam pela fila; recarrega
  };

  const header = (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.eyebrow}>{demoMode ? 'FINANCEIRO · DEMONSTRAÇÃO' : 'FINANCEIRO'}</Text>
        <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: c.text }}>Caixa</Text>
      </View>
      <Pressable style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={doExport} disabled={exporting}
        accessibilityRole="button" accessibilityLabel={`Exportar PDF do caixa de ${monthLabel(ym)}`} accessibilityState={{ busy: exporting }}>
        {exporting ? <ActivityIndicator size="small" color={c.primary} /> : <Ionicons name="download-outline" size={19} color={c.text} />}
      </Pressable>
    </View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <ResponsiveScroll>
          {header}
          <View style={{ paddingHorizontal: spacing.lg, gap: 14 }}>
            <SkeletonCard lines={3} />
            <SkeletonCard lines={2} />
            <SkeletonList rows={4} />
          </View>
        </ResponsiveScroll>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        {header}

        {/* Mês */}
        <View style={[styles.monthNav, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Pressable onPress={() => setYm(addMonths(ym, -1))} hitSlop={10} accessibilityRole="button" accessibilityLabel="Mês anterior" style={styles.monthArrow}>
            <Ionicons name="chevron-back" size={20} color={c.text} />
          </Pressable>
          <Pressable onPress={() => setYm(thisMonth)} disabled={isCurrent} accessibilityRole="button" accessibilityLabel={isCurrent ? monthLabel(ym) : 'Voltar para o mês atual'} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 15, color: c.text, textTransform: 'capitalize' }}>{monthLabel(ym)}</Text>
            {!isCurrent ? <Text style={{ fontSize: 10.5, color: c.primary, fontFamily: font.bodyBold }}>toque para voltar ao mês atual</Text> : null}
          </Pressable>
          <Pressable onPress={() => setYm(addMonths(ym, 1))} disabled={isCurrent} hitSlop={10} accessibilityRole="button" accessibilityLabel="Próximo mês" style={[styles.monthArrow, isCurrent && { opacity: 0.25 }]}>
            <Ionicons name="chevron-forward" size={20} color={c.text} />
          </Pressable>
        </View>

        {error ? (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 12 }}>
            <EmptyState icon="cloud-offline-outline" title="Sem conexão" subtitle={error} actionLabel="Tentar de novo" onAction={() => { setLoading(true); load(); }} />
          </Card>
        ) : null}

        {/* Resultado do mês */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <LinearGradient colors={['#0B1E3F', '#14315F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroGlow} />
            <Text style={styles.heroLabel}>RESULTADO DO MÊS</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 6 }}>
              <Text style={[styles.heroValue, { color: month.result < 0 ? '#FF8A80' : '#fff' }]} numberOfLines={1} adjustsFontSizeToFit>
                {brl(month.result)}
              </Text>
            </View>
            <Text style={{ color: '#a9bef0', fontSize: 11.5, marginTop: 4 }}>
              {month.count === 0
                ? 'Nenhum lançamento neste mês'
                : resultDelta == null
                  ? `margem de ${month.margin.toFixed(0)}%`
                  : `${resultDelta >= 0 ? '▲' : '▼'} ${Math.abs(resultDelta).toFixed(0)}% vs. mês anterior · margem ${month.margin.toFixed(0)}%`}
            </Text>

            <View style={styles.heroSplit}>
              <HeroCol dot="#5dffa8" label="Entradas" value={brl(month.inc)} />
              <View style={styles.heroDiv} />
              <HeroCol dot="#FF6B60" label="Saídas" value={brl(month.exp)} />
            </View>
            <View style={styles.heroFoot}>
              <Ionicons name="wallet-outline" size={14} color="#9fb4e6" />
              <Text style={{ color: '#cfdcff', fontSize: 12, fontFamily: font.bodyBold }}>
                Saldo acumulado {isCurrent ? 'hoje' : `até ${monthLabel(ym).split(' ')[0]}`}: {brl(balance)}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Ações rápidas */}
        {canEdit ? (
          <View style={styles.actions}>
            <QuickAction icon="arrow-up" label="Receita" color={c.good} soft={c.goodSoft} onPress={() => setSheet('receita')} />
            <QuickAction icon="arrow-down" label="Despesa" color={c.bad} soft={c.badSoft} onPress={() => setSheet('despesa')} />
            <QuickAction icon="calendar-outline" label="Conta" color="#C9860C" soft={c.amberSoft} onPress={() => setSheet('conta')} />
          </View>
        ) : null}

        {toast ? (
          <View style={[styles.toast, { backgroundColor: c.goodSoft, borderColor: c.good + '55' }]}>
            <Ionicons name="checkmark-circle" size={16} color={c.good} />
            <Text style={{ color: c.text, fontFamily: font.bodyBold, fontSize: 12.5 }}>{toast}</Text>
          </View>
        ) : null}

        {syncError && !demoMode ? (
          <View style={[styles.toast, { backgroundColor: c.badSoft, borderColor: c.bad + '55' }]}>
            <Ionicons name="alert-circle" size={16} color={c.bad} />
            <Text style={{ flex: 1, color: c.bad, fontFamily: font.bodyBold, fontSize: 12.5 }}>{syncError}</Text>
          </View>
        ) : null}

        {/* Contas a pagar e receber */}
        <SectionHeader title="Contas a pagar e receber" action="Ver todas" onAction={() => router.push('/contas')} />
        <Pressable onPress={() => router.push('/contas')} accessibilityRole="button" accessibilityLabel="Abrir contas a pagar e a receber"
          style={({ pressed }) => [{ marginHorizontal: spacing.lg }, pressed && { opacity: 0.8 }]}>
          <Card>
            {payables.length === 0 ? (
              <View style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={[styles.cIcon, { backgroundColor: c.amberSoft }]}><Ionicons name="calendar-outline" size={18} color="#C9860C" /></View>
                <Text style={{ flex: 1, color: c.muted, fontSize: 12.5, lineHeight: 18 }}>
                  Cadastre contas a pagar e a receber para ver vencimentos e a previsão do fim do mês.
                </Text>
              </View>
            ) : (
              <>
                {pay.overdueCount > 0 ? (
                  <View style={[styles.alert, { backgroundColor: c.badSoft }]}>
                    <Ionicons name="alert-circle" size={16} color={c.bad} />
                    <Text style={{ flex: 1, color: c.bad, fontFamily: font.bodyBold, fontSize: 12.5 }}>
                      {pay.overdueCount} conta(s) vencida(s) · {brl(pay.overdueAmount)}
                    </Text>
                  </View>
                ) : pay.dueSoonCount > 0 ? (
                  <View style={[styles.alert, { backgroundColor: c.amberSoft }]}>
                    <Ionicons name="time-outline" size={16} color="#C9860C" />
                    <Text style={{ flex: 1, color: '#9a6a00', fontFamily: font.bodyBold, fontSize: 12.5 }}>
                      {pay.dueSoonCount} conta(s) vencem nos próximos 7 dias
                    </Text>
                  </View>
                ) : null}
                <View style={styles.cRow}>
                  <Cell label="A pagar" value={brlK(pay.toPay)} color={c.bad} />
                  <View style={[styles.cDiv, { backgroundColor: c.line }]} />
                  <Cell label="A receber" value={brlK(pay.toReceive)} color={c.good} />
                  {isCurrent ? (
                    <>
                      <View style={[styles.cDiv, { backgroundColor: c.line }]} />
                      <Cell label="Previsto fim do mês" value={brlK(forecast)} color={forecast >= 0 ? c.primary : c.bad} />
                    </>
                  ) : null}
                </View>
              </>
            )}
          </Card>
        </Pressable>

        {/* Evolução */}
        {hasSeries ? (
          <>
            <SectionHeader title="Últimos 6 meses" />
            <Card style={{ marginHorizontal: spacing.lg, padding: 14 }}>
              <CashflowChart data={series.map((p) => ({ label: p.label, inc: p.inc, exp: p.exp }))} />
              <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
                <Legend color={c.good} label="Entradas" />
                <Legend color={c.bad} label="Saídas" />
                <Legend color={c.primary} label="Resultado" />
              </View>
            </Card>
          </>
        ) : null}

        {/* Para onde foi o dinheiro */}
        {cats.length > 0 ? (
          <>
            <SectionHeader title="Para onde foi o dinheiro" />
            <Card style={{ marginHorizontal: spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 }}>
                <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
                  <Donut data={cats} centerTop="" centerBottom="" />
                  <View style={{ position: 'absolute', alignItems: 'center' }}>
                    <Text style={{ fontFamily: font.displayBold, fontSize: 14, color: c.text }}>{brlK(month.exp)}</Text>
                    <Text style={{ fontSize: 10, color: c.muted }}>saídas</Text>
                  </View>
                </View>
                <View style={{ flex: 1, gap: 11 }}>
                  {cats.map((e) => (
                    <Pressable key={e.name} onPress={() => { setFilter('saidas'); setQ(e.name === 'Outros' ? '' : e.name); }} accessibilityRole="button" accessibilityLabel={`Ver saídas de ${e.name}`}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: e.color }} />
                        <Text style={{ fontSize: 12, color: c.text, flex: 1 }} numberOfLines={1}>{e.name}</Text>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: c.text }}>{brlK(e.value)}</Text>
                        <Text style={{ fontSize: 10.5, color: c.muted, width: 32, textAlign: 'right' }}>{e.pct < 1 ? '<1' : e.pct}%</Text>
                      </View>
                      <View style={[styles.catTrack, { backgroundColor: c.surface2 }]}>
                        <View style={{ width: `${Math.max(e.pct, 3)}%`, height: '100%', borderRadius: 3, backgroundColor: e.color }} />
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            </Card>
          </>
        ) : null}

        {/* Movimentações */}
        <SectionHeader title={`Movimentações (${monthTx.length})`} action={exporting ? 'Gerando…' : 'Exportar PDF'} onAction={doExport} />
        <View style={{ paddingHorizontal: spacing.lg, marginBottom: 10 }}>
          <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.line }]}>
            <Ionicons name="search" size={16} color={c.muted2} />
            <TextInput value={q} onChangeText={setQ} placeholder="Buscar categoria ou placa…" placeholderTextColor={c.muted2}
              autoCapitalize="none" style={{ flex: 1, color: c.text, fontFamily: font.bodyBold, fontSize: 13.5, paddingVertical: 10 }} />
            {q ? (
              <Pressable onPress={() => setQ('')} hitSlop={8} accessibilityLabel="Limpar busca"><Ionicons name="close-circle" size={17} color={c.muted2} /></Pressable>
            ) : null}
          </View>
        </View>
        <View style={styles.chips}>
          {(['todas', 'entradas', 'saidas'] as Filter[]).map((f) => {
            const on = f === filter;
            const label = f === 'todas' ? 'Todas' : f === 'entradas' ? 'Entradas' : 'Saídas';
            return (
              <Pressable key={f} onPress={() => setFilter(f)} accessibilityRole="button" accessibilityState={{ selected: on }}
                style={[styles.chip, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : 'transparent' }]}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {monthTx.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 16 }}>
            <EmptyState
              icon="receipt-outline"
              title={q || filter !== 'todas' ? 'Nada encontrado' : 'Nenhuma movimentação'}
              subtitle={q || filter !== 'todas' ? 'Tente outro filtro ou busca.' : `Ainda não há lançamentos em ${monthLabel(ym)}.`}
              actionLabel={canEdit && !q && filter === 'todas' ? 'Lançar receita ou despesa' : undefined}
              onAction={canEdit && !q && filter === 'todas' ? () => setSheet('despesa') : undefined}
            />
          </Card>
        ) : (
          <View style={{ marginBottom: 16 }}>
            {days.map((d) => (
              <View key={d.date} style={{ marginBottom: 10 }}>
                <View style={styles.dayHead}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: c.muted }}>{d.label}</Text>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: d.net >= 0 ? c.good : c.bad }}>
                    {d.net >= 0 ? '+' : '−'} {brl(Math.abs(d.net))}
                  </Text>
                </View>
                <Card style={{ marginHorizontal: spacing.lg }}>
                  {d.items.map((t, i) => {
                    const plate = plateFromNote(t.note);
                    const inc = t.kind === 'receita';
                    return (
                      <View key={t.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                        <View style={[styles.txIcon, { backgroundColor: inc ? c.goodSoft : c.badSoft }]}>
                          <Ionicons name={inc ? 'arrow-up' : 'arrow-down'} size={17} color={inc ? c.good : c.bad} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }} numberOfLines={1}>{t.category}</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                            {plate ? (
                              <View style={[styles.plate, { backgroundColor: c.surface2 }]}>
                                <Text style={{ fontSize: 10, color: c.muted, fontFamily: font.bodyBold, letterSpacing: 0.4 }}>{plate}</Text>
                              </View>
                            ) : null}
                            {t.pending ? (
                              <View style={[styles.plate, { backgroundColor: c.amberSoft, flexDirection: 'row', gap: 3, alignItems: 'center' }]}>
                                <Ionicons name="cloud-upload-outline" size={10} color="#C9860C" />
                                <Text style={{ fontSize: 9.5, color: '#C9860C', fontFamily: font.bodyBold }}>a sincronizar</Text>
                              </View>
                            ) : null}
                            <Text style={{ fontSize: 11, color: c.muted }}>
                              {[!plate && !t.pending ? (inc ? 'Entrada' : 'Saída') : null, brDate(t.date), txTime(t)].filter(Boolean).join(' · ')}
                            </Text>
                          </View>
                        </View>
                        <Text style={{ fontFamily: font.display, fontSize: 13.5, color: inc ? c.good : c.text }}>
                          {inc ? '+' : '−'} {brl(t.amount)}
                        </Text>
                      </View>
                    );
                  })}
                </Card>
              </View>
            ))}
            {monthTx.length > shown.length ? (
              <Pressable onPress={() => setLimit((l) => l + PAGE)} style={[styles.more, { borderColor: c.line, backgroundColor: c.surface }]} accessibilityRole="button">
                <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>
                  Mostrar mais ({monthTx.length - shown.length})
                </Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </ResponsiveScroll>

      <EntrySheet kind={sheet} onClose={closeSheet} />
    </View>
  );
}

function HeroCol({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot }} />
        <Text style={{ fontSize: 10.5, color: '#a9bef0' }}>{label}</Text>
      </View>
      <Text style={{ fontFamily: font.display, fontSize: 14.5, color: '#fff', marginTop: 3 }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
    </View>
  );
}

function QuickAction({ icon, label, color, soft, onPress }: { icon: any; label: string; color: string; soft: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Lançar ${label.toLowerCase()}`}
      style={({ pressed }) => [styles.qa, { backgroundColor: c.surface, borderColor: c.line }, pressed && { opacity: 0.75 }]}>
      <View style={[styles.qaIcon, { backgroundColor: soft }]}><Ionicons name={icon} size={18} color={color} /></View>
      <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.text }}>{label}</Text>
    </Pressable>
  );
}

function Cell({ label, value, color }: { label: string; value: string; color: string }) {
  const { c } = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text style={{ fontFamily: font.display, fontSize: 15, color }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 10, color: c.muted, fontFamily: font.bodyBold, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ fontSize: 11, color: c.muted, fontFamily: font.bodyBold }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 10 },
  eyebrow: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1.5, color: '#8aa0d6' },
  iconBtn: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  monthNav: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, marginBottom: 12, borderWidth: 1, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 6 },
  monthArrow: { width: 38, height: 34, alignItems: 'center', justifyContent: 'center' },

  hero: { borderRadius: radius.xl, padding: 20, overflow: 'hidden' },
  heroGlow: { position: 'absolute', right: -50, top: -60, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(93,255,168,0.10)' },
  heroLabel: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: '#9fb4e6' },
  heroValue: { fontFamily: font.displayBold, fontSize: 32, letterSpacing: -0.5, flexShrink: 1 },
  heroSplit: { flexDirection: 'row', alignItems: 'center', marginTop: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 12 },
  heroDiv: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.12)' },
  heroFoot: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14 },

  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: spacing.lg, marginTop: 14 },
  qa: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: 14, paddingVertical: 11 },
  qaIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },

  toast: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: spacing.lg, marginTop: 12, borderWidth: 1, borderRadius: 12, padding: 11 },

  alert: { flexDirection: 'row', alignItems: 'center', gap: 8, margin: 12, marginBottom: 0, borderRadius: 10, padding: 10 },
  cRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 6 },
  cDiv: { width: 1, height: 28 },
  cIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  catTrack: { height: 5, borderRadius: 3, marginTop: 6, overflow: 'hidden' },

  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },

  dayHead: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.lg + 4, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  txIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  plate: { paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: 6 },
  more: { marginHorizontal: spacing.lg, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
});
