import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, EmptyState } from '@/components/ui';
import { Donut, CashflowChart, CashPoint, Sparkline } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { SkeletonCard, SkeletonList } from '@/components/Skeleton';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { useReady } from '@/hooks/useReady';
import { useEntries } from '@/context/EntriesContext';
import { dbEnabled, dbListFinanceEntries } from '@/services/db';
import { financeProjection, forecastCashflow, brl, brlK } from '@/services/projections';
import { exportFinanceReport } from '@/services/report';
import { financeKpis, financeCashflow, financeCategories, financeTransactions, financeExpenseTotal } from '@/data/finance';

type TxItem = { id: string; title: string; date: string; value: string; positive: boolean; status: string; pending?: boolean };

type Period = '6' | '3' | '12';
type Filter = 'todas' | 'entradas' | 'saidas';

const MONTHS_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** ISO "2026-08-31" -> "31 ago" (sem problemas de fuso). */
function fmtDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return m ? `${String(d).padStart(2, '0')} ${MONTHS_ABBR[m - 1]}` : iso;
}

export default function Financeiro() {
  const { c } = useTheme();
  const ready = useReady();
  const { entries, dbRev } = useEntries();
  const router = useRouter();
  const [sheet, setSheet] = useState<EntryKind | null>(null);
  const [period, setPeriod] = useState<Period>('6');
  const [filter, setFilter] = useState<Filter>('todas');
  const [exporting, setExporting] = useState(false);
  const [dbTx, setDbTx] = useState<TxItem[] | null>(null);
  const proj = financeProjection();

  // Lê as movimentações do Data Connect (com fallback pro mock se offline/sem Firebase).
  useEffect(() => {
    if (!dbEnabled) { setDbTx(null); return; }
    let alive = true;
    dbListFinanceEntries(100)
      .then((rows) => {
        if (!alive) return;
        setDbTx(rows.map((e) => ({
          id: e.id,
          title: e.category,
          date: fmtDate(e.date),
          value: (e.kind === 'receita' ? '+ ' : '- ') + brl(e.amount),
          positive: e.kind === 'receita',
          status: 'Pago',
        })));
      })
      .catch(() => { if (alive) setDbTx(null); }); // fallback: mantém o mock
    return () => { alive = false; };
  }, [dbRev]);

  // Série do gráfico: meses realizados + projeção pela tendência.
  const chartData = useMemo<CashPoint[]>(() => {
    const s = financeCashflow[period];
    const base: CashPoint[] = s.labels.map((label, i) => ({ label, inc: s.inc[i], exp: s.exp[i] }));
    const f = forecastCashflow(s.labels, s.inc, s.exp, period === '3' ? 2 : 3);
    const proj: CashPoint[] = f.labels.map((label, i) => ({ label, inc: f.inc[i], exp: f.exp[i], projected: true }));
    return [...base, ...proj];
  }, [period]);

  // Totais do período realizado (para o resumo abaixo do gráfico).
  const totals = useMemo(() => {
    const s = financeCashflow[period];
    const inc = s.inc.reduce((a, b) => a + b, 0);
    const exp = s.exp.reduce((a, b) => a + b, 0);
    const res = inc - exp;
    return { inc, exp, res, margin: inc ? (res / inc) * 100 : 0 };
  }, [period]);

  const allTx: TxItem[] = useMemo(() => {
    const locais: TxItem[] = entries.map((e) => ({
      id: e.id,
      title: e.category + (e.vehicle ? ` · ${e.vehicle}` : ''),
      date: e.date,
      value: (e.type === 'receita' ? '+ ' : '- ') + brl(e.amount),
      positive: e.type === 'receita',
      status: e.pendingSync ? 'Não sincronizado' : 'Pago',
      pending: e.pendingSync,
    }));
    return [...locais, ...(dbTx ?? financeTransactions)];
  }, [entries, dbTx]);

  const tx = useMemo(
    () => allTx.filter((t) => (filter === 'todas' ? true : filter === 'entradas' ? t.positive : !t.positive)),
    [allTx, filter],
  );

  const doExport = async () => {
    setExporting(true);
    try {
      await exportFinanceReport();
    } catch {
      Alert.alert('Ops', 'Não foi possível gerar o relatório.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        {!ready ? (
          <View style={{ paddingHorizontal: spacing.lg, paddingTop: 6, gap: 14 }}>
            <SkeletonCard lines={3} />
            <SkeletonCard lines={2} />
            <SkeletonList rows={4} />
          </View>
        ) : (
        <View>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>FINANCEIRO</Text>
            <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: c.text }}>Fluxo de caixa</Text>
          </View>
          <Pressable style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => setSheet('receita')}
            accessibilityRole="button" accessibilityLabel="Novo lançamento" accessibilityHint="Abre o formulário para registrar uma receita ou despesa">
            <Ionicons name="add" size={20} color={c.primary} />
          </Pressable>
          <Pressable style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={doExport} disabled={exporting}
            accessibilityRole="button" accessibilityLabel="Exportar relatório financeiro em PDF"
            accessibilityHint="Gera um PDF do fluxo de caixa e abre o compartilhamento"
            accessibilityState={{ disabled: exporting, busy: exporting }}>
            {exporting ? <ActivityIndicator size="small" color={c.primary} /> : <Ionicons name="download-outline" size={19} color={c.text} />}
          </Pressable>
        </View>

        {/* Saldo */}
        <View style={{ paddingHorizontal: spacing.lg, marginTop: 4 }}>
          <LinearGradient colors={['#0B1E3F', '#14315F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.balance}>
            <View style={styles.balanceGlow} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.balLabel}>SALDO EM CAIXA · REALIZADO</Text>
                <Text style={styles.balValue}>{financeKpis.balance}</Text>
                <View style={styles.toPayPill}>
                  <Ionicons name="alert-circle-outline" size={13} color="#FFB020" />
                  <Text style={{ color: '#FFD98A', fontFamily: font.bodyBold, fontSize: 11.5 }}>A pagar em set · {financeKpis.toPayMonth}</Text>
                </View>
              </View>
              <View style={{ paddingTop: 6 }}>
                <Sparkline values={financeCashflow['6'].inc} color="#FFB020" width={92} height={44} />
              </View>
            </View>
            <View style={styles.balSplit}>
              <View style={styles.balCol}>
                <View style={styles.dotRow}><View style={[styles.dot, { backgroundColor: '#5dffa8' }]} /><Text style={styles.balColLbl}>Entradas</Text></View>
                <Text style={styles.balColVal}>{financeKpis.revenue}</Text>
              </View>
              <View style={styles.balDivider} />
              <View style={styles.balCol}>
                <View style={styles.dotRow}><View style={[styles.dot, { backgroundColor: '#FF6B60' }]} /><Text style={styles.balColLbl}>Saídas</Text></View>
                <Text style={styles.balColVal}>{financeKpis.expense}</Text>
              </View>
              <View style={styles.balDivider} />
              <View style={styles.balCol}>
                <View style={styles.dotRow}><View style={[styles.dot, { backgroundColor: '#FFB020' }]} /><Text style={styles.balColLbl}>Pendente</Text></View>
                <Text style={styles.balColVal}>{financeKpis.toPayTotal}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Entradas, saídas e projeção */}
        <SectionHeader title="Entradas, saídas e projeção" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ padding: 12, paddingBottom: 6 }}>
            <View style={[styles.seg, { backgroundColor: c.surface2, borderColor: c.line }]}>
              {([['3', 'Trimestre'], ['6', '6 meses'], ['12', 'Ano']] as [Period, string][]).map(([k, l]) => {
                const on = k === period;
                return (
                  <Pressable key={k} onPress={() => setPeriod(k)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Período: ${l}`} style={[styles.segBtn, on && { backgroundColor: c.bg }]}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: on ? c.primary : c.muted }}>{l}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
            <CashflowChart data={chartData} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 }}>
              <Legend color={c.good} label="Entradas" />
              <Legend color={c.bad} label="Saídas" />
              <Legend color={c.primary} label="Resultado" />
              <Legend color={c.muted2} label="Projeção" />
            </View>
          </View>

          {/* Resumo do período */}
          <View style={[styles.summary, { borderTopColor: c.line }]}>
            <SummaryCell label="Entradas" value={brlK(totals.inc)} color={c.good} />
            <View style={[styles.sumDiv, { backgroundColor: c.line }]} />
            <SummaryCell label="Saídas" value={brlK(totals.exp)} color={c.bad} />
            <View style={[styles.sumDiv, { backgroundColor: c.line }]} />
            <SummaryCell label="Resultado" value={brlK(totals.res)} color={totals.res >= 0 ? c.good : c.bad} />
            <View style={[styles.sumDiv, { backgroundColor: c.line }]} />
            <SummaryCell label="Margem" value={`${totals.margin.toFixed(0)}%`} color={c.primary} />
          </View>
        </Card>

        {/* Projeção de saldo */}
        <SectionHeader title="Projeção de saldo" />
        <Card style={{ marginHorizontal: spacing.lg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="trending-up" size={22} color={c.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: c.muted }}>PRÓXIMOS 30 DIAS</Text>
            <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: c.text, marginTop: 1 }}>{brl(proj.projected)}</Text>
            <Text style={{ fontSize: 11, color: c.muted, marginTop: 1 }}>média dos meses · base para IA</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: proj.up ? c.good : c.bad }}>
              {proj.up ? '▲' : '▼'} {Math.abs(proj.trendPct).toFixed(1)}%
            </Text>
          </View>
        </Card>

        {/* Contas a pagar (mês) */}
        <Pressable
          onPress={() => router.push('/contas' as any)}
          accessibilityRole="button"
          accessibilityLabel="Abrir contas a pagar e a receber"
          style={({ pressed }) => [{ paddingHorizontal: spacing.lg, marginTop: 18 }, pressed && { opacity: 0.7 }]}
        >
          <View style={[styles.forecast, { backgroundColor: c.amberSoft, borderColor: c.amber + '55' }]}>
            <View style={[styles.forecastIcon, { backgroundColor: c.amber }]}>
              <Ionicons name="calendar-outline" size={18} color="#3a2a00" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: '#9a6a00' }}>CONTAS A PAGAR E RECEBER</Text>
              <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: c.text, marginTop: 1 }}>{financeKpis.toPayMonth}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.muted2} />
          </View>
        </Pressable>

        {/* Despesas por categoria */}
        <SectionHeader title="Para onde vai o dinheiro" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 }}>
            <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
              <Donut data={financeCategories} centerTop="" centerBottom="" />
              <View style={{ position: 'absolute', alignItems: 'center' }}>
                <Text style={{ fontFamily: font.displayBold, fontSize: 14, color: c.text }}>{brlK(financeExpenseTotal)}</Text>
                <Text style={{ fontSize: 10, color: c.muted }}>saídas</Text>
              </View>
            </View>
            <View style={{ flex: 1, gap: 11 }}>
              {financeCategories.map((e) => (
                <View key={e.name}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: e.color }} />
                    <Text style={{ fontSize: 12, color: c.text, fontFamily: font.body, flex: 1 }} numberOfLines={1}>{e.name}</Text>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: c.text }}>{brlK(e.value)}</Text>
                  </View>
                  <View style={[styles.catTrack, { backgroundColor: c.surface2 }]}>
                    <View style={{ width: `${e.pct}%`, height: '100%', borderRadius: 3, backgroundColor: e.color }} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </Card>

        {/* Movimentações */}
        <SectionHeader title="Movimentações" action={exporting ? 'Gerando…' : 'Exportar PDF'} onAction={doExport} />
        <View style={styles.chips}>
          {(['todas', 'entradas', 'saidas'] as Filter[]).map((f) => {
            const on = f === filter;
            const label = f === 'todas' ? 'Todas' : f === 'entradas' ? 'Entradas' : 'Saídas';
            return (
              <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : 'transparent' }]}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: on ? c.primary : c.muted }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
          {tx.length === 0 ? (
            <EmptyState icon="receipt-outline" title="Nada por aqui" subtitle={filter === 'entradas' ? 'Nenhuma entrada no período.' : filter === 'saidas' ? 'Nenhuma saída no período.' : 'Nenhuma movimentação registrada.'} actionLabel="Novo lançamento" onAction={() => setSheet('receita')} />
          ) : (
            tx.map((t, i) => (
              <View key={t.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.positive ? c.goodSoft : c.badSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={t.positive ? 'arrow-up' : 'arrow-down'} size={18} color={t.positive ? c.good : c.bad} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }} numberOfLines={1}>{t.title}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Text style={{ fontSize: 11, color: c.muted }}>{t.date}</Text>
                    {t.pending ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: c.amberSoft, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 20 }}>
                        <Ionicons name="cloud-upload-outline" size={10} color="#C9860C" />
                        <Text style={{ fontSize: 9.5, color: '#C9860C', fontFamily: font.bodyBold }}>a sincronizar</Text>
                      </View>
                    ) : t.status && t.status !== 'Pago' ? (
                      <Text style={{ fontSize: 11, color: c.muted }}>· {t.status}</Text>
                    ) : null}
                  </View>
                </View>
                <Text style={{ fontFamily: font.display, fontSize: 13.5, color: t.positive ? c.good : c.text }}>{t.value}</Text>
              </View>
            ))
          )}
        </Card>
        </View>
        )}
      </ResponsiveScroll>

      <EntrySheet kind={sheet} onClose={() => setSheet(null)} />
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

function SummaryCell({ label, value, color }: { label: string; value: string; color: string }) {
  const { c } = useTheme();
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={`${label}: ${value}`} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text style={{ fontFamily: font.display, fontSize: 13.5, color }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 9.5, color: c.muted, fontFamily: font.bodyBold, letterSpacing: 0.3 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 8 },
  eyebrow: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1.5, color: '#8aa0d6' },
  iconBtn: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  balance: { borderRadius: radius.xl, padding: 20, overflow: 'hidden' },
  balanceGlow: { position: 'absolute', right: -50, top: -60, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,176,32,0.16)' },
  balLabel: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: '#9fb4e6' },
  balValue: { fontFamily: font.displayBold, fontSize: 30, color: '#fff', marginTop: 6, letterSpacing: -0.5 },
  toPayPill: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  balSplit: { flexDirection: 'row', alignItems: 'center', marginTop: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 12 },
  balCol: { flex: 1, alignItems: 'center' },
  balDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.12)' },
  dotRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  balColLbl: { fontSize: 10.5, color: '#a9bef0' },
  balColVal: { fontFamily: font.display, fontSize: 13.5, color: '#fff', marginTop: 3 },

  seg: { flexDirection: 'row', gap: 4, borderRadius: 12, borderWidth: 1, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },

  summary: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, paddingVertical: 14, paddingHorizontal: 8 },
  sumDiv: { width: 1, height: 26 },

  forecast: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, borderWidth: 1, padding: 14 },
  forecastIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  catTrack: { height: 5, borderRadius: 3, marginTop: 6, overflow: 'hidden' },

  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
});
