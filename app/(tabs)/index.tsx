import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { loadActiveTrip, type ActiveTrip } from '@/services/activeTrip';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { Card, SectionHeader, KpiCard, Hero, StatusPill } from '@/components/ui';
import { CashflowChart, Sparkline } from '@/components/Charts';
import { brl } from '@/services/projections';
import { useFleetCosts } from '@/hooks/useFleetCosts';
import { useAlerts } from '@/hooks/useAlerts';
import { useHomeStats, type TrackingStats } from '@/hooks/useHomeStats';
import { useEntries } from '@/context/EntriesContext';
import { useDemoGuard } from '@/hooks/useDemoGuard';
import { DriveCard } from '@/components/DriveCard';
import { TruckIcon } from '@/components/TruckIcon';
import { Avatar } from '@/components/Avatar';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import {
  addMonths, balanceUntil, changePct, fromLocalEntry, isoDate, monthLabel, monthOf, monthlySeries,
  payablesSummary, summarizeMonth, type MonthSummary,
} from '@/services/cash';

function todayLabel() {
  return new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
}

/** "▲ 12% vs. mês ant." — null quando não há mês anterior para comparar. */
const vsPrev = (now: number, before: number) => {
  const p = changePct(now, before);
  return p == null ? null : { text: `${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(0)}% vs. mês ant.`, up: p >= 0 };
};

/** "agora", "8 min", "3 h", "2 dias". */
function ago(iso: string): string {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (min < 1) return 'agora';
  if (min < 60) return `${min} min`;
  if (min < 1440) return `${Math.round(min / 60)} h`;
  const d = Math.round(min / 1440);
  return `${d} dia${d > 1 ? 's' : ''}`;
}

export default function Home() {
  const { c } = useTheme();
  const { user, can, demoMode } = useAuth();
  const router = useRouter();
  const { entries } = useEntries();
  const guard = useDemoGuard();
  const [range, setRange] = useState<'3' | '6' | '12'>('6');
  const [sheet, setSheetRaw] = useState<EntryKind | null>(null);
  const setSheet = (k: EntryKind) => guard(() => setSheetRaw(k));

  const isDriverRole = user?.role === 'operador';
  const alerts = useAlerts({ finance: can('finance'), fleet: !isDriverRole && can('fleet') });
  const stats = useHomeStats({ finance: can('finance'), fleet: !isDriverRole && can('fleet') });
  const kmFmt = (n: number) => `${Math.round(n).toLocaleString('pt-BR')} km`;

  // Mesmas contas do Caixa: banco + fila offline do aparelho.
  const today = isoDate(new Date());
  const ym = monthOf(today);
  const fin = useMemo(() => {
    const txs = demoMode ? stats.txs : [...entries.map(fromLocalEntry), ...stats.txs];
    const month = summarizeMonth(txs, ym);
    const prev = summarizeMonth(txs, addMonths(ym, -1));
    const six = monthlySeries(txs, ym, 6);
    return {
      has: txs.length > 0,
      month,
      prev,
      balance: balanceUntil(txs, ym),
      pay: payablesSummary(stats.payables, today),
      six,
      series: monthlySeries(txs, ym, Number(range)),
    };
  }, [entries, stats.txs, stats.payables, ym, today, range, demoMode]);
  const hasChart = fin.series.some((p) => p.inc > 0 || p.exp > 0);
  const incTrend = vsPrev(fin.month.inc, fin.prev.inc);
  const expTrend = vsPrev(fin.month.exp, fin.prev.exp);
  const dash = (v: string) => (stats.loading ? '—' : v);

  if (!user) return null;
  const isDriver = user.role === 'operador';

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll topGap={8}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.push('/(tabs)/perfil')} style={({ pressed }) => pressed && { opacity: 0.8 }}>
            <Avatar uri={user.avatarUri} initials={user.initials} size={44} radius={14} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 10.5, color: c.muted2, fontFamily: font.bodyBold, letterSpacing: 1, textTransform: 'uppercase' }}>{todayLabel()}</Text>
            <Text style={{ fontFamily: font.display, fontSize: 18, color: c.text, marginTop: 1 }}>
              {(isDriver ? 'Boa viagem, ' : 'Olá, ') + user.name.split(' ')[0]}
            </Text>
          </View>
          <Pressable style={[styles.bell, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.push('/notificacoes' as any)}
            accessibilityRole="button"
            accessibilityLabel={alerts.total > 0 ? `Notificações, ${alerts.total} pendência${alerts.total > 1 ? 's' : ''}` : 'Notificações'}>
            <Ionicons name="notifications-outline" size={20} color={c.text} />
            {alerts.total > 0 ? (
              <View style={[styles.dot, { backgroundColor: c.bad, borderColor: c.surface }]} />
            ) : null}
          </Pressable>
        </View>

        {isDriver ? (
          <DriverHome onOpen={setSheet} fin={fin} />
        ) : (
          <>
            <AlertsCard a={alerts} canFinance={can('finance')} canFleet={can('fleet')} />

            {can('finance') && (
              <Pressable onPress={() => router.push('/(tabs)/financeiro')} accessibilityRole="button" accessibilityLabel={`Saldo em caixa ${brl(fin.balance)}. Abrir o Caixa`}
                style={({ pressed }) => [{ paddingHorizontal: spacing.lg }, pressed && { opacity: 0.85 }]}>
                <Hero>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.heroLabel}>Saldo em caixa · realizado</Text>
                      <Text style={[styles.heroBalance, fin.balance < 0 && { color: '#FF8A80' }]} numberOfLines={1} adjustsFontSizeToFit>
                        {dash(brl(fin.balance))}
                      </Text>
                      <Text style={[styles.heroSub, fin.pay.overdueCount > 0 && { color: '#FFB4AE', fontFamily: font.bodyBold }]}>
                        {stats.loading ? ' '
                          : stats.financeError ? 'Sem conexão — puxe o Caixa para atualizar'
                          : fin.pay.overdueCount > 0 ? `⚠ ${fin.pay.overdueCount} conta(s) vencida(s) · ${brl(fin.pay.overdueAmount)}`
                          : fin.pay.monthToPay > 0 ? `A pagar até o fim do mês · ${brl(fin.pay.monthToPay)}`
                          : !fin.has ? 'Lance a primeira receita ou despesa'
                          : 'Nenhuma conta a pagar este mês'}
                      </Text>
                    </View>
                    {fin.six.some((p) => p.inc > 0 || p.exp > 0) ? (
                      <View style={{ paddingTop: 4 }}>
                        <Sparkline values={fin.six.map((p) => p.inc - p.exp)} color="#8fd0ff" width={88} height={42} />
                      </View>
                    ) : null}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 22, marginTop: 16 }}>
                    <MiniStat label={`Entradas · ${monthLabel(ym).split(' ')[0]}`} value={dash(brl(fin.month.inc))} />
                    <MiniStat label="Saídas" value={dash(brl(fin.month.exp))} />
                    <MiniStat label="Resultado" value={dash(brl(fin.month.result))} />
                  </View>
                </Hero>
              </Pressable>
            )}

            {/* KPIs */}
            <View style={styles.grid}>
              {can('finance') && (
                <>
                  <KpiCard label="Entradas no mês" value={dash(brl(fin.month.inc))} trend={incTrend?.text} trendUp={incTrend?.up ?? true}
                    icon={<Badge bg={c.goodSoft} fg={c.good} name="trending-up" />}
                    spark={<Sparkline values={fin.six.map((p) => p.inc)} color={c.good} width={52} height={22} />} />
                  {/* Saída que sobe é ruim: a seta fica vermelha quando aumenta. */}
                  <KpiCard label="Saídas no mês" value={dash(brl(fin.month.exp))} trend={expTrend?.text} trendUp={expTrend ? !expTrend.up : true}
                    icon={<Badge bg={c.badSoft} fg={c.bad} name="trending-down" />}
                    spark={<Sparkline values={fin.six.map((p) => p.exp)} color={c.bad} width={52} height={22} />} />
                </>
              )}
              {can('fleet') && (
                <>
                  <KpiCard label="Rodados no mês" value={dash(kmFmt(stats.kmMonth))}
                    trend={stats.loading ? undefined : `${stats.tripsMonth} viage${stats.tripsMonth === 1 ? 'm' : 'ns'}`} trendUp
                    icon={<Badge bg={c.primarySoft} fg={c.primary} name="speedometer" />}
                    spark={<Sparkline values={stats.kmLast7} color={c.primary} width={52} height={22} />} />
                  <KpiCard label="Veículos ativos" value={dash(String(stats.vehiclesActive))}
                    trend={stats.loading || !stats.vehiclesTotal ? undefined : `de ${stats.vehiclesTotal} na frota`} trendUp
                    icon={
                      <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: c.amberSoft, alignItems: 'center', justifyContent: 'center' }}>
                        <TruckIcon size={20} color="#C9860C" />
                      </View>
                    } />
                </>
              )}
            </View>

            {/* Fluxo de caixa */}
            {can('finance') && (
              <>
                <SectionHeader title="Fluxo de caixa" action="Ver tudo" onAction={() => router.push('/(tabs)/financeiro')} />
                <Card style={{ marginHorizontal: spacing.lg }}>
                  <View style={{ padding: 12 }}>
                    <Segmented value={range} onChange={setRange} />
                  </View>
                  <View style={{ paddingHorizontal: 14, paddingBottom: 10 }}>
                    {hasChart ? (
                      <>
                        <CashflowChart data={fin.series.map((p) => ({ label: p.label, inc: p.inc, exp: p.exp }))} height={172} />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
                          <MiniLegend color={c.good} label="Entradas" />
                          <MiniLegend color={c.bad} label="Saídas" />
                          <MiniLegend color={c.primary} label="Resultado" />
                        </View>
                      </>
                    ) : (
                      <View style={{ alignItems: 'center', paddingVertical: 26, gap: 6 }}>
                        <Ionicons name="bar-chart-outline" size={26} color={c.muted2} />
                        <Text style={{ fontSize: 12.5, color: c.muted, textAlign: 'center' }}>
                          {stats.loading ? 'Carregando…' : 'Sem lançamentos no período. O gráfico aparece com a primeira receita ou despesa.'}
                        </Text>
                      </View>
                    )}
                  </View>
                </Card>
                <RealCostsCard />
              </>
            )}

            {/* Ações rápidas */}
            <SectionHeader title="Ações rápidas" />
            <View style={styles.qa}>
              {can('finance') && <Qa icon="add" bg={c.goodSoft} fg={c.good} label="Receita" onPress={() => setSheet('receita')} />}
              {can('finance') && <Qa icon="remove" bg={c.badSoft} fg={c.bad} label="Despesa" onPress={() => setSheet('despesa')} />}
              {can('fleet') && <Qa icon="map-outline" bg={c.primarySoft} fg={c.primary} label="Viagem" onPress={() => setSheet('viagem')} />}
              {can('fleet') && <Qa icon="water-outline" bg={c.amberSoft} fg="#C9860C" label="Abastecer" onPress={() => setSheet('abastecimento')} />}
              {can('fleet') && <Qa icon="cloud-upload-outline" bg={c.primarySoft} fg={c.primary} label="CT-e" onPress={() => router.push('/importar-cte' as any)} />}            </View>

            {/* Rastreamento ao vivo (última posição real de cada veículo) */}
            {can('fleet') && stats.tracking && (
              <>
                <SectionHeader title="Rastreamento ao vivo" action="Mapa" onAction={() => router.push('/(tabs)/m2m')} />
                <TrackingCard t={stats.tracking} onSetup={() => router.push('/(tabs)/frota')} />
              </>
            )}

            {/* Top veículos */}
            {can('fleet') && !stats.loading && (
              <>
                <SectionHeader title="Veículos mais custosos" action={stats.costly.length > 0 ? 'Rentabilidade' : 'Frota'} onAction={() => router.push((stats.costly.length > 0 ? '/rentabilidade' : '/(tabs)/frota') as any)} />
                <Card style={{ marginHorizontal: spacing.lg, marginBottom: 16 }}>
                  {stats.costly.length === 0 ? (
                    <View style={[styles.row, { gap: 12 }]}>
                      <Ionicons name="analytics-outline" size={20} color={c.muted2} />
                      <Text style={{ flex: 1, fontSize: 12.5, color: c.muted, lineHeight: 18 }}>
                        Registre viagens com abastecimento para ver quanto cada veículo custa por km.
                      </Text>
                    </View>
                  ) : stats.costly.map((v, i) => (
                    <Pressable key={v.plate} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}
                      onPress={() => router.push('/rentabilidade' as any)} accessibilityRole="button">
                      <View style={[styles.rank, { backgroundColor: c.surface2 }]}>
                        <Text style={{ fontFamily: font.display, color: c.muted }}>{i + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}{v.model ? ` · ${v.model}` : ''}</Text>
                        <Text style={{ fontSize: 11, color: c.muted }}>{brl(v.costPerKm)}/km · {Math.round(v.km).toLocaleString('pt-BR')} km</Text>
                      </View>
                      <Text style={{ fontFamily: font.display, color: c.text }}>{brl(v.totalCost)}</Text>
                    </Pressable>
                  ))}
                </Card>
              </>
            )}
          </>
        )}
      </ResponsiveScroll>

      <EntrySheet kind={sheet} onClose={() => setSheetRaw(null)} />
    </View>
  );
}

function DriverHome({ onOpen, fin }: { onOpen: (k: EntryKind) => void; fin: { month: MonthSummary; balance: number; has: boolean } }) {
  const { c } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [active, setActive] = useState<ActiveTrip | null>(null);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    loadActiveTrip(`${user.companyId}:${user.email.toLowerCase()}`).then(setActive);
  }, [user]));

  return (
    <>
      {active ? (
        <Pressable onPress={() => router.push('/viagem')} accessibilityRole="button" accessibilityLabel={`Viagem em andamento para ${active.destination}. Abrir o mapa`}
          style={({ pressed }) => [styles.activeTrip, { backgroundColor: c.good }, pressed && { opacity: 0.9 }]}>
          <View style={styles.activeIcon}><Ionicons name="navigate" size={22} color={c.good} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#eafff3', fontSize: 11, fontFamily: font.bodyBold, letterSpacing: 0.6 }}>VIAGEM EM ANDAMENTO</Text>
            <Text style={{ color: '#fff', fontFamily: font.display, fontSize: 15.5, marginTop: 2 }} numberOfLines={1}>
              {active.origin.split(',')[0]} → {active.destination}
            </Text>
          </View>
          <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 13 }}>Abrir mapa ›</Text>
        </Pressable>
      ) : (
        <BigButton icon="navigate" bg={c.goodSoft} fg={c.good} title="Iniciar viagem" desc="Mapa com trânsito, Waze e Google Maps" onPress={() => router.push('/viagem')} />
      )}

      <DriveCard />

      {/* Resumo financeiro do motorista */}
      <View style={{ paddingHorizontal: spacing.lg, marginBottom: 4 }}>
        <Card style={{ padding: 16 }}>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: c.muted }}>MEU CAIXA DO MÊS</Text>
          <Text style={{ fontFamily: font.displayBold, fontSize: 26, color: fin.month.result >= 0 ? c.good : c.bad, marginTop: 4 }}>
            {brl(fin.month.result)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 16, marginTop: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 10.5, color: c.muted }}>Receitas</Text>
              <Text style={{ fontFamily: font.display, fontSize: 15, color: c.good, marginTop: 2 }}>{brl(fin.month.inc)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 10.5, color: c.muted }}>Despesas</Text>
              <Text style={{ fontFamily: font.display, fontSize: 15, color: c.bad, marginTop: 2 }}>{brl(fin.month.exp)}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <Pressable onPress={() => onOpen('receita')} accessibilityRole="button" accessibilityLabel="Lançar receita"
              style={[styles.driverFinBtn, { backgroundColor: c.goodSoft, borderColor: c.good + '44' }]}>
              <Ionicons name="arrow-up" size={16} color={c.good} />
              <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.good }}>Receita</Text>
            </Pressable>
            <Pressable onPress={() => onOpen('despesa')} accessibilityRole="button" accessibilityLabel="Lançar despesa"
              style={[styles.driverFinBtn, { backgroundColor: c.badSoft, borderColor: c.bad + '44' }]}>
              <Ionicons name="arrow-down" size={16} color={c.bad} />
              <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.bad }}>Despesa</Text>
            </Pressable>
          </View>
        </Card>
      </View>

      <BigButton icon="time-outline" bg={c.primarySoft} fg={c.primary} title="Minhas viagens" desc="Cidades por onde passei e km rodados" onPress={() => router.push('/minhas-viagens')} />
      <BigButton icon="map-outline" bg={c.primarySoft} fg={c.primary} title="Lançar viagem já feita" desc="Origem, destino e hodômetro" onPress={() => onOpen('viagem')} />
      <BigButton icon="navigate" bg={c.primarySoft} fg={c.primary} title="Rastrear pelo celular" desc="Compartilha sua posição no mapa da frota" onPress={() => router.push('/rastrear' as any)} />
      <BigButton icon="time-outline" bg={c.primarySoft} fg={c.primary} title="Registrar hodômetro" desc="Fim da viagem ou abastecimento" onPress={() => onOpen('hodometro')} />
      <View style={{ height: 16 }} />
    </>
  );
}

// ---- pequenos componentes -------------------------------------------------
/** Central de alertas: contas, manutenção e documentos que precisam de atenção. */
function AlertsCard({ a, canFinance, canFleet }: { a: ReturnType<typeof useAlerts>; canFinance: boolean; canFleet: boolean }) {
  const { c } = useTheme();
  const router = useRouter();
  if (a.loading) return null;

  const rows = [
    canFinance && { key: 'bills', icon: 'wallet-outline' as const, label: 'Contas', over: a.billsOverdue, soon: a.billsSoon, route: '/contas' },
    canFleet && { key: 'maint', icon: 'construct-outline' as const, label: 'Manutenção', over: a.maintOverdue, soon: a.maintSoon, route: '/manutencao' },
    canFleet && { key: 'docs', icon: 'document-text-outline' as const, label: 'Documentos', over: a.docsOverdue, soon: a.docsSoon, route: '/documentos' },
  ].filter(Boolean) as { key: string; icon: any; label: string; over: number; soon: number; route: string }[];
  if (rows.length === 0) return null;

  const allClear = a.total === 0;
  return (
    <View style={{ paddingHorizontal: spacing.lg, marginTop: 8 }}>
      <Card style={{ paddingVertical: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4 }}>
          <Ionicons name={allClear ? 'checkmark-circle' : 'alert-circle'} size={16} color={allClear ? c.good : c.bad} />
          <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.text }}>{allClear ? 'Tudo em dia' : 'Precisa de atenção'}</Text>
        </View>
        {rows.map((r, i) => {
          const pill = r.over > 0
            ? { t: `${r.over} vencida${r.over > 1 ? 's' : ''}`, fg: c.bad, bg: c.badSoft }
            : r.soon > 0
            ? { t: `${r.soon} a vencer`, fg: '#C9860C', bg: c.amberSoft }
            : { t: 'em dia', fg: c.good, bg: c.goodSoft };
          return (
            <Pressable key={r.key} onPress={() => router.push(r.route as any)} accessibilityRole="button"
              accessibilityLabel={`${r.label}: ${pill.t}`}
              style={({ pressed }) => [styles.row, { paddingVertical: 11 }, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, pressed && { opacity: 0.7 }]}>
              <Ionicons name={r.icon} size={18} color={c.muted} />
              <Text style={{ flex: 1, fontSize: 13, color: c.text, fontFamily: font.bodyBold }}>{r.label}</Text>
              <View style={{ backgroundColor: pill.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }}>
                <Text style={{ color: pill.fg, fontSize: 10.5, fontFamily: font.bodyBold }}>{pill.t}</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={c.muted2} />
            </Pressable>
          );
        })}
      </Card>
    </View>
  );
}

/** Rastreamento real: quantos rastreadores mandaram posição nos últimos 15 min. */
function TrackingCard({ t, onSetup }: { t: TrackingStats; onSetup: () => void }) {
  const { c } = useTheme();
  const live = t.online > 0;
  const stopped = t.online - t.moving;
  const noSignal = t.withDevice - t.online;
  return (
    <View style={{ paddingHorizontal: spacing.lg }}>
      <LinearGradient colors={[c.m2mFrom, c.m2mTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.m2m}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="radio-outline" size={20} color="#eafff6" />
          <Text style={{ color: '#eafff6', fontFamily: font.bodyBold, fontSize: 14 }}>Frota conectada</Text>
          <View style={styles.liveTag}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: live ? '#5dffa8' : '#9fb4c8' }} />
            <Text style={{ color: '#eafff6', fontFamily: font.bodyBold, fontSize: 10.5 }}>{live ? 'AO VIVO' : 'SEM SINAL'}</Text>
          </View>
        </View>

        {t.withDevice === 0 ? (
          <Pressable onPress={onSetup} accessibilityRole="button" accessibilityLabel="Vincular rastreador na frota">
            <Text style={{ color: '#eafff6', fontFamily: font.display, fontSize: 15, marginTop: 12 }}>Nenhum rastreador conectado</Text>
            <Text style={{ color: '#c9f5e2', fontSize: 12, marginTop: 4, lineHeight: 17 }}>
              Vincule o IMEI do rastreador ao veículo na Frota, ou ative “Rastrear pelo celular” no app do motorista. ›
            </Text>
          </Pressable>
        ) : (
          <>
            <Text style={{ color: '#eafff6', fontFamily: font.display, fontSize: 15, marginTop: 12 }}>
              {t.online} de {t.withDevice} rastreador{t.withDevice > 1 ? 'es' : ''} online
            </Text>
            <View style={{ flexDirection: 'row', gap: 18, marginTop: 12 }}>
              <MiniStat label="Em movimento" value={String(t.moving)} light />
              <MiniStat label="Parados" value={String(stopped)} light />
              <MiniStat label="Sem sinal" value={String(noSignal)} light />
            </View>
            {t.lastSeenAt ? (
              <Text style={{ color: '#c9f5e2', fontSize: 11, marginTop: 10 }}>Última posição recebida há {ago(t.lastSeenAt)}</Text>
            ) : null}
          </>
        )}
      </LinearGradient>
    </View>
  );
}

function MiniStat({ label, value, light }: { label: string; value: string; light?: boolean }) {
  const { c } = useTheme();
  return (
    <View>
      <Text style={{ fontSize: 10.5, color: light ? '#A7E8C8' : '#A9BEF0' }}>{label}</Text>
      <Text style={{ fontFamily: font.display, fontSize: 15, color: '#fff' }}>{value}</Text>
    </View>
  );
}

function Badge({ bg, fg, name }: { bg: string; fg: string; name: any }) {
  return (
    <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={18} color={fg} />
    </View>
  );
}

function Qa({ icon, bg, fg, label, onPress }: { icon: any; bg: string; fg: string; label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable style={[styles.qaBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={onPress}>
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={fg} />
      </View>
      <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: c.text }}>{label}</Text>
    </Pressable>
  );
}

function BigButton({ icon, bg, fg, title, desc, onPress }: { icon: any; bg: string; fg: string; title: string; desc: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable style={[styles.bigBtn, { backgroundColor: c.surface, borderColor: c.line }]} onPress={onPress}>
      <View style={{ width: 50, height: 50, borderRadius: 15, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={24} color={fg} />
      </View>
      <View>
        <Text style={{ fontFamily: font.display, fontSize: 16, color: c.text }}>{title}</Text>
        <Text style={{ fontSize: 12, color: c.muted, marginTop: 2 }}>{desc}</Text>
      </View>
    </Pressable>
  );
}

function Segmented({ value, onChange }: { value: string; onChange: (v: any) => void }) {
  const { c } = useTheme();
  const opts = [{ k: '6', l: '6 meses' }, { k: '3', l: 'Trimestre' }, { k: '12', l: 'Ano' }];
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.surface2, borderColor: c.line, borderWidth: 1, borderRadius: 12, padding: 3, gap: 3 }}>
      {opts.map((o) => {
        const on = o.k === value;
        return (
          <Pressable key={o.k} onPress={() => onChange(o.k)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Período: ${o.l}`} style={{ flex: 1, paddingVertical: 6, borderRadius: 9, backgroundColor: on ? c.surface : 'transparent', alignItems: 'center' }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: on ? c.primary : c.muted }}>{o.l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Custo por km REAL, apurado das viagens e abastecimentos.
 * Só aparece quando existem dados — nunca exibe número estimado como se fosse real.
 */
function RealCostsCard() {
  const { c } = useTheme();
  const router = useRouter();
  const { loading, costPerKm, kmPerL, trips } = useFleetCosts();

  if (loading || trips === 0 || costPerKm <= 0) return null;

  return (
    <Pressable
      onPress={() => router.push('/viagens' as any)}
      accessibilityRole="button"
      accessibilityLabel={`Custo real por km: ${brl(costPerKm)}. Abrir viagens`}
      style={({ pressed }) => [pressed && { opacity: 0.7 }]}
    >
      <Card style={{ marginHorizontal: spacing.lg, marginTop: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="speedometer-outline" size={22} color={c.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1, color: c.muted }}>
            CUSTO REAL · {trips} VIAGEM(NS)
          </Text>
          <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text, marginTop: 1 }}>{brl(costPerKm)}/km</Text>
          {kmPerL > 0 ? (
            <Text style={{ fontSize: 11.5, color: c.muted }}>consumo {kmPerL.toFixed(1).replace('.', ',')} km/l</Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.muted2} />
      </Card>
    </Pressable>
  );
}

function MiniLegend({ color, label }: { color: string; label: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ fontSize: 10.5, color: c.muted, fontFamily: font.bodyBold }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingVertical: 6 },
  avatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  bell: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, borderWidth: 2 },
  heroLabel: { fontSize: 12, color: '#A9BEF0', fontFamily: font.bodyBold },
  heroBalance: { fontFamily: font.displayBold, fontSize: 34, color: '#fff', marginVertical: 4 },
  heroSub: { fontSize: 12, color: '#BCCCF3' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: spacing.lg, paddingTop: 14 },
  qa: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg },
  qaBtn: { flex: 1, borderWidth: 1, borderRadius: 16, paddingVertical: 12, alignItems: 'center', gap: 7 },
  m2m: { borderRadius: radius.lg, padding: 16 },
  liveTag: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,.16)', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  rank: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  offbanner: { flexDirection: 'row', alignItems: 'center', gap: 9, marginHorizontal: spacing.lg, marginTop: 8, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  bigBtn: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: spacing.lg, marginTop: 12, borderWidth: 1, borderRadius: radius.lg, padding: 18 },
  activeTrip: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: spacing.lg, marginTop: 8, marginBottom: 4, borderRadius: radius.lg, padding: 16 },
  activeIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  driverFinBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1.5, borderRadius: 12, paddingVertical: 11 },
});
