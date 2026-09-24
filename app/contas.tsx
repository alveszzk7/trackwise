import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { dbEnabled, dbListPayables, dbMarkPayablePaid, type DbPayable } from '@/services/db';
import { payableStatus, payablesSummary, daysUntilDue, type PayableStatus } from '@/services/fleetMetrics';
import { useDueReminders } from '@/hooks/useDueReminders';
import { brl, brlK } from '@/services/projections';

/** Antecedência do alerta de vencimento (em dias). */
const LEAD_KEY = '@trackwise/dueLeadDays';
const LEAD_OPTIONS = [7, 10, 15];

type Filtro = 'todas' | 'aberto' | 'vencidas' | 'pagas';
const FILTROS: { k: Filtro; label: string }[] = [
  { k: 'aberto', label: 'Em aberto' },
  { k: 'vencidas', label: 'Vencidas' },
  { k: 'pagas', label: 'Pagas' },
  { k: 'todas', label: 'Todas' },
];

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDate = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return m ? `${String(d).padStart(2, '0')} ${MONTHS[m - 1]}` : iso;
};
const todayISO = () => new Date().toISOString().slice(0, 10);

export default function Contas() {
  const { c } = useTheme();
  const router = useRouter();
  const [list, setList] = useState<DbPayable[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sheet, setSheet] = useState<EntryKind | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('aberto');
  const [leadDays, setLeadDays] = useState(7);
  const today = todayISO();

  // Antecedência do alerta, lembrada entre sessões.
  useEffect(() => {
    AsyncStorage.getItem(LEAD_KEY)
      .then((v) => { const d = Number(v); if (LEAD_OPTIONS.includes(d)) setLeadDays(d); })
      .catch(() => {});
  }, []);

  const changeLead = (d: number) => {
    setLeadDays(d);
    AsyncStorage.setItem(LEAD_KEY, String(d)).catch(() => {});
  };

  const load = useCallback(async () => {
    if (!dbEnabled) { setList([]); setLoading(false); return; }
    try {
      setList(await dbListPayables(200));
    } catch {
      setList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const items = list ?? [];
  const s = payablesSummary(items, today, leadDays);

  // Agenda os lembretes locais de vencimento (só roda em build, não no Expo Go).
  useDueReminders(items, leadDays);

  const visiveis = useMemo(
    () =>
      items.filter((p) => {
        const st = payableStatus(p, today);
        if (filtro === 'todas') return true;
        if (filtro === 'pagas') return st === 'pago';
        if (filtro === 'vencidas') return st === 'vencida';
        return st !== 'pago'; // em aberto
      }),
    [items, filtro, today],
  );

  const givePaid = (p: DbPayable) => {
    Alert.alert('Dar baixa', `Marcar "${p.description}" como ${p.kind === 'pagar' ? 'paga' : 'recebida'}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            await dbMarkPayablePaid(p.id, today);
            load();
          } catch {
            Alert.alert('Ops', 'Não foi possível dar baixa agora. Verifique a conexão.');
          }
        },
      },
    ]);
  };

  const tone = (st: PayableStatus, kind: string) => {
    if (st === 'pago') return { bg: c.surface2, fg: c.muted, label: 'paga' };
    if (st === 'vencida') return { bg: c.badSoft, fg: c.bad, label: 'vencida' };
    if (st === 'vence-hoje') return { bg: c.amberSoft, fg: '#9a6a00', label: 'vence hoje' };
    return { bg: kind === 'receber' ? c.goodSoft : c.primarySoft, fg: kind === 'receber' ? c.good : c.primary, label: 'a vencer' };
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}
      >
        <ScreenHeader
          eyebrow="FINANCEIRO"
          title="Contas"
          subtitle="A pagar e a receber"
          right={
            <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
              <Ionicons name="close" size={18} color={c.text} />
            </Pressable>
          }
        />

        {loading ? (
          <View style={{ paddingTop: 60, alignItems: 'center' }}><ActivityIndicator color={c.primary} /></View>
        ) : items.length === 0 ? (
          <Card style={{ marginHorizontal: spacing.lg }}>
            <EmptyState
              icon="calendar-outline"
              title="Nenhuma conta cadastrada"
              subtitle="Cadastre parcelas, fornecedores e fretes a receber para acompanhar vencimentos e não ser pego de surpresa."
              actionLabel="Nova conta"
              onAction={() => setSheet('conta')}
            />
          </Card>
        ) : (
          <>
            {s.overdueCount > 0 ? (
              <View style={{ paddingHorizontal: spacing.lg, paddingBottom: 12 }}>
                <View style={[styles.alert, { backgroundColor: c.badSoft, borderColor: c.bad + '55' }]}>
                  <Ionicons name="alert-circle" size={20} color={c.bad} />
                  <Text style={{ flex: 1, fontFamily: font.bodyBold, fontSize: 12.5, color: c.bad }}>
                    {s.overdueCount} conta(s) vencida(s) · {brl(s.overdue)}
                  </Text>
                </View>
              </View>
            ) : null}

            {s.dueSoonCount > 0 ? (
              <View style={{ paddingHorizontal: spacing.lg, paddingBottom: 12 }}>
                <View style={[styles.alert, { backgroundColor: c.amberSoft, borderColor: c.amber + '55' }]}>
                  <Ionicons name="time-outline" size={20} color="#9a6a00" />
                  <Text style={{ flex: 1, fontFamily: font.bodyBold, fontSize: 12.5, color: '#9a6a00' }}>
                    {s.dueSoonCount} conta(s) vencem em até {leadDays} dias · {brl(s.dueSoon)}
                  </Text>
                </View>
              </View>
            ) : null}

            <Card style={{ marginHorizontal: spacing.lg, padding: 16 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: c.muted }}>
                SALDO PREVISTO · {s.open} EM ABERTO
              </Text>
              <Text style={{ fontFamily: font.displayBold, fontSize: 28, color: s.net >= 0 ? c.good : c.bad, marginTop: 4 }}>
                {brl(s.net)}
              </Text>
              <View style={[styles.split, { borderTopColor: c.line }]}>
                <Cell label="A receber" value={brlK(s.toReceive)} color={c.good} />
                <View style={[styles.div, { backgroundColor: c.line }]} />
                <Cell label="A pagar" value={brlK(s.toPay)} color={c.bad} />
                <View style={[styles.div, { backgroundColor: c.line }]} />
                <Cell label="Vencido" value={brlK(s.overdue)} color={s.overdue > 0 ? c.bad : c.muted} />
              </View>
            </Card>

            <SectionHeader title="Lançamentos" action="Nova conta" onAction={() => setSheet('conta')} />

            {/* Filtros — para achar rápido o que já foi lançado */}
            <View style={styles.chips}>
              {FILTROS.map((f) => {
                const on = f.k === filtro;
                return (
                  <Pressable
                    key={f.k}
                    onPress={() => setFiltro(f.k)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`Filtrar: ${f.label}`}
                    style={[styles.chip, { borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : 'transparent' }]}
                  >
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: on ? c.primary : c.muted }}>{f.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
              {visiveis.length === 0 ? (
                <EmptyState
                  icon="funnel-outline"
                  title="Nada neste filtro"
                  subtitle="Troque o filtro acima para ver as outras contas."
                />
              ) : visiveis.map((p, i) => {
                const st = payableStatus(p, today);
                const faltam = daysUntilDue(p.dueDate, today);
                const t = tone(st, p.kind);
                const receber = p.kind === 'receber';
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => (st === 'pago' ? undefined : givePaid(p))}
                    disabled={st === 'pago'}
                    accessibilityRole="button"
                    accessibilityLabel={`${p.description}, ${brl(p.amount)}, vence ${fmtDate(p.dueDate)}, ${t.label}`}
                    accessibilityHint={st === 'pago' ? undefined : 'Toque para dar baixa'}
                    style={({ pressed }) => [styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, pressed && { opacity: 0.7 }]}
                  >
                    <View style={[styles.icon, { backgroundColor: t.bg }]}>
                      <Ionicons name={receber ? 'arrow-down' : 'arrow-up'} size={17} color={t.fg} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }} numberOfLines={1}>
                        {p.description}
                      </Text>
                      <Text style={{ fontSize: 11, color: st === 'vencida' ? c.bad : c.muted, marginTop: 1 }} numberOfLines={1}>
                        {st === 'pago'
                          ? `paga · venceu ${fmtDate(p.dueDate)}`
                          : faltam > 0
                            ? `vence ${fmtDate(p.dueDate)} · em ${faltam} dia${faltam > 1 ? 's' : ''}`
                            : faltam === 0
                              ? 'vence hoje'
                              : `venceu ${fmtDate(p.dueDate)} · há ${Math.abs(faltam)} dia${Math.abs(faltam) > 1 ? 's' : ''}`}
                        {p.counterparty ? ` · ${p.counterparty}` : ''}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 3 }}>
                      <Text style={{ fontFamily: font.display, fontSize: 14, color: st === 'pago' ? c.muted : receber ? c.good : c.text }}>
                        {receber ? '+' : '−'} {brlK(p.amount)}
                      </Text>
                      <View style={{ backgroundColor: t.bg, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 }}>
                        <Text style={{ fontSize: 9.5, color: t.fg, fontFamily: font.bodyBold }}>{t.label}</Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </Card>

            <SectionHeader title="Alerta de vencimento" />
            <Card style={{ marginHorizontal: spacing.lg, padding: 16 }}>
              <Text style={{ fontSize: 12.5, color: c.muted, lineHeight: 18, marginBottom: 12 }}>
                Receber aviso no celular com esta antecedência do vencimento:
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {LEAD_OPTIONS.map((d) => {
                  const on = d === leadDays;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => changeLead(d)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`Avisar ${d} dias antes do vencimento`}
                      style={[styles.chip, { flex: 1, alignItems: 'center', borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : 'transparent' }]}
                    >
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: on ? c.primary : c.muted }}>
                        {d} dias
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

            <Text style={{ fontSize: 11, color: c.muted2, textAlign: 'center', paddingHorizontal: spacing.xl, paddingTop: 12, lineHeight: 16 }}>
              Toque em uma conta em aberto para dar baixa. Os avisos são agendados no aparelho e funcionam mesmo sem internet.
            </Text>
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
      <Text style={{ fontFamily: font.display, fontSize: 13.5, color }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 9.5, color: c.muted, fontFamily: font.bodyBold }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, padding: 12 },
  split: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, marginTop: 14, paddingTop: 14 },
  div: { width: 1, height: 26 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  icon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', gap: 7, paddingHorizontal: spacing.lg, paddingBottom: 10, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
});
