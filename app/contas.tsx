import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { dbEnabled, dbListPayables, dbMarkPayablePaid, type DbPayable } from '@/services/db';
import { payableStatus, payablesSummary, type PayableStatus } from '@/services/fleetMetrics';
import { brl, brlK } from '@/services/projections';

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
  const today = todayISO();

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
  const s = payablesSummary(items, today);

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
            <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
              {items.map((p, i) => {
                const st = payableStatus(p as any, today);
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
                      <Text style={{ fontSize: 11, color: c.muted, marginTop: 1 }} numberOfLines={1}>
                        vence {fmtDate(p.dueDate)}
                        {p.counterparty ? ` · ${p.counterparty}` : ''}
                        {p.vehicle?.plate ? ` · ${p.vehicle.plate}` : ''}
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

            <Text style={{ fontSize: 11, color: c.muted2, textAlign: 'center', paddingHorizontal: spacing.xl, paddingTop: 10 }}>
              Toque em uma conta em aberto para dar baixa.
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
});
