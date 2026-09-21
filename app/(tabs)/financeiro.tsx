import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader } from '@/components/ui';
import { Donut, CashflowChart, Sparkline } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { expenseCategories, transactions, kpis, cashflow } from '@/data/mock';

const EXPENSE_TOTAL = 227600;
const brl = (v: number) => (v >= 1000 ? `R$ ${(v / 1000).toFixed(1).replace('.', ',')}k` : `R$ ${v}`);

type Period = '6' | '3' | '12';
type Filter = 'todas' | 'entradas' | 'saidas';

export default function Financeiro() {
  const { c } = useTheme();
  const [sheet, setSheet] = useState<EntryKind | null>(null);
  const [period, setPeriod] = useState<Period>('6');
  const [filter, setFilter] = useState<Filter>('todas');

  const tx = useMemo(
    () => transactions.filter((t) => (filter === 'todas' ? true : filter === 'entradas' ? t.positive : !t.positive)),
    [filter],
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>FINANCEIRO</Text>
            <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: c.text }}>Fluxo de caixa</Text>
          </View>
          <Pressable style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => setSheet('receita')}>
            <Ionicons name="add" size={20} color={c.primary} />
          </Pressable>
          <Pressable style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => { /* exportar */ }}>
            <Ionicons name="download-outline" size={19} color={c.text} />
          </Pressable>
        </View>

        {/* Saldo — card com sparkline */}
        <View style={{ paddingHorizontal: spacing.lg, marginTop: 4 }}>
          <LinearGradient colors={['#0B1E3F', '#14315F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.balance}>
            <View style={styles.balanceGlow} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.balLabel}>SALDO EM CAIXA · SETEMBRO</Text>
                <Text style={styles.balValue}>{kpis.balance}</Text>
                <View style={styles.trendPill}>
                  <Ionicons name="trending-up" size={13} color="#5dffa8" />
                  <Text style={{ color: '#5dffa8', fontFamily: font.bodyBold, fontSize: 11.5 }}>{kpis.balanceTrend}</Text>
                  <Text style={{ color: '#9fb4e6', fontSize: 11 }}>vs. mês anterior</Text>
                </View>
              </View>
              <View style={{ paddingTop: 6 }}>
                <Sparkline values={cashflow['6'].inc} color="#FFB020" width={92} height={44} />
              </View>
            </View>
            <View style={styles.balSplit}>
              <View style={styles.balCol}>
                <View style={styles.dotRow}><View style={[styles.dot, { backgroundColor: '#5dffa8' }]} /><Text style={styles.balColLbl}>Entradas</Text></View>
                <Text style={styles.balColVal}>{kpis.revenue}</Text>
              </View>
              <View style={styles.balDivider} />
              <View style={styles.balCol}>
                <View style={styles.dotRow}><View style={[styles.dot, { backgroundColor: '#FF6B60' }]} /><Text style={styles.balColLbl}>Saídas</Text></View>
                <Text style={styles.balColVal}>{kpis.expense}</Text>
              </View>
              <View style={styles.balDivider} />
              <View style={styles.balCol}>
                <View style={styles.dotRow}><View style={[styles.dot, { backgroundColor: '#FFB020' }]} /><Text style={styles.balColLbl}>Custo/km</Text></View>
                <Text style={styles.balColVal}>{kpis.costPerKm}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Fluxo de caixa */}
        <SectionHeader title="Entradas × saídas" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ padding: 12, paddingBottom: 6 }}>
            <View style={[styles.seg, { backgroundColor: c.surface2, borderColor: c.line }]}>
              {([['6', '6 meses'], ['3', 'Trimestre'], ['12', 'Ano']] as [Period, string][]).map(([k, l]) => {
                const on = k === period;
                return (
                  <Pressable key={k} onPress={() => setPeriod(k)} style={[styles.segBtn, on && { backgroundColor: c.bg }]}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: on ? c.primary : c.muted }}>{l}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
            <CashflowChart {...cashflow[period]} />
            <View style={{ flexDirection: 'row', gap: 18, marginTop: 8 }}>
              <Legend color={c.primary} label="Entradas" />
              <Legend color={c.amber} label="Saídas" />
            </View>
          </View>
        </Card>

        {/* Projeção IA — faixa de destaque */}
        <View style={{ paddingHorizontal: spacing.lg, marginTop: 18 }}>
          <View style={[styles.forecast, { backgroundColor: c.amberSoft, borderColor: c.amber + '55' }]}>
            <View style={[styles.forecastIcon, { backgroundColor: c.amber }]}>
              <Ionicons name="sparkles" size={18} color="#3a2a00" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: '#9a6a00' }}>PROJEÇÃO · PRÓXIMOS 30 DIAS</Text>
              <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: c.text, marginTop: 1 }}>{kpis.projection}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontFamily: font.bodyBold, color: c.good, fontSize: 13 }}>▲ 19,8%</Text>
              <Text style={{ fontSize: 10.5, color: c.muted }}>motor de IA</Text>
            </View>
          </View>
        </View>

        {/* Despesas por categoria */}
        <SectionHeader title="Para onde vai o dinheiro" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 }}>
            <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
              <Donut data={expenseCategories} centerTop="" centerBottom="" />
              <View style={{ position: 'absolute', alignItems: 'center' }}>
                <Text style={{ fontFamily: font.displayBold, fontSize: 15, color: c.text }}>R$ 227k</Text>
                <Text style={{ fontSize: 10, color: c.muted }}>no mês</Text>
              </View>
            </View>
            <View style={{ flex: 1, gap: 11 }}>
              {expenseCategories.map((e) => (
                <View key={e.name}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: e.color }} />
                    <Text style={{ fontSize: 12, color: c.text, fontFamily: font.body, flex: 1 }} numberOfLines={1}>{e.name}</Text>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: c.text }}>{brl(Math.round((e.pct / 100) * EXPENSE_TOTAL))}</Text>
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
        <SectionHeader title="Movimentações" action="Exportar" />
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
            <Text style={{ padding: 22, textAlign: 'center', color: c.muted, fontFamily: font.bodyBold }}>Nenhuma movimentação</Text>
          ) : (
            tx.map((t, i) => (
              <View key={t.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.positive ? c.goodSoft : c.badSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={t.positive ? 'arrow-up' : 'arrow-down'} size={18} color={t.positive ? c.good : c.bad} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }} numberOfLines={1}>{t.title}</Text>
                  <Text style={{ fontSize: 11, color: c.muted }}>{t.date}</Text>
                </View>
                <Text style={{ fontFamily: font.display, fontSize: 14, color: t.positive ? c.good : c.text }}>{t.value}</Text>
              </View>
            ))
          )}
        </Card>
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

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 8 },
  eyebrow: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1.5, color: '#8aa0d6' },
  iconBtn: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  balance: { borderRadius: radius.xl, padding: 20, overflow: 'hidden' },
  balanceGlow: { position: 'absolute', right: -50, top: -60, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,176,32,0.16)' },
  balLabel: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: '#9fb4e6' },
  balValue: { fontFamily: font.displayBold, fontSize: 33, color: '#fff', marginTop: 6, letterSpacing: -0.5 },
  trendPill: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  balSplit: { flexDirection: 'row', alignItems: 'center', marginTop: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, paddingVertical: 12 },
  balCol: { flex: 1, alignItems: 'center' },
  balDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.12)' },
  dotRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  balColLbl: { fontSize: 10.5, color: '#a9bef0' },
  balColVal: { fontFamily: font.display, fontSize: 14.5, color: '#fff', marginTop: 3 },

  seg: { flexDirection: 'row', gap: 4, borderRadius: 12, borderWidth: 1, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },

  forecast: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, borderWidth: 1, padding: 14 },
  forecastIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  catTrack: { height: 5, borderRadius: 3, marginTop: 6, overflow: 'hidden' },

  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
});
