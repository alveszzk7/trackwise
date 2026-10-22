import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { Card, SectionHeader, KpiCard, Hero, StatusPill } from '@/components/ui';
import { CashflowChart, CashPoint, Sparkline } from '@/components/Charts';
import { forecastCashflow, brl } from '@/services/projections';
import { useFleetCosts } from '@/hooks/useFleetCosts';
import { useAlerts } from '@/hooks/useAlerts';
import { useHomeStats } from '@/hooks/useHomeStats';
import { TruckIcon } from '@/components/TruckIcon';
import { Avatar } from '@/components/Avatar';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { kpis, vehicles, m2m, operational } from '@/data/mock';
import { financeKpis, financeCashflow } from '@/data/finance';
import { unreadCount } from '@/data/notifications';

const TODAY = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });

export default function Home() {
  const { c } = useTheme();
  const { user, can } = useAuth();
  const router = useRouter();
  const [range, setRange] = useState<'3' | '6' | '12'>('6');
  const [sheet, setSheet] = useState<EntryKind | null>(null);

  const chartData = useMemo<CashPoint[]>(() => {
    const s = financeCashflow[range];
    const base: CashPoint[] = s.labels.map((label, i) => ({ label, inc: s.inc[i], exp: s.exp[i] }));
    const f = forecastCashflow(s.labels, s.inc, s.exp, range === '3' ? 2 : 3);
    const proj: CashPoint[] = f.labels.map((label, i) => ({ label, inc: f.inc[i], exp: f.exp[i], projected: true }));
    return [...base, ...proj];
  }, [range]);

  const isDriverRole = user?.role === 'operador';
  const alerts = useAlerts({ finance: !isDriverRole && can('finance'), fleet: !isDriverRole && can('fleet') });
  const stats = useHomeStats({ finance: !isDriverRole && can('finance'), fleet: !isDriverRole && can('fleet') });
  const kmFmt = (n: number) => `${Math.round(n).toLocaleString('pt-BR')} km`;
  const costlyRows = stats.costly.length > 0
    ? stats.costly.map((v) => ({ key: v.plate, plate: v.plate, model: v.model, sub: `${brl(v.costPerKm)}/km · ${Math.round(v.km)} km`, right: brl(v.totalCost), id: undefined as string | undefined }))
    : vehicles.slice(0, 3).map((v) => ({ key: v.id, plate: v.plate, model: v.model, sub: `${v.costPerKm}/km · ${v.kmMonth} km`, right: v.totalCost, id: v.id as string | undefined }));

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
            <Text style={{ fontSize: 10.5, color: c.muted2, fontFamily: font.bodyBold, letterSpacing: 1, textTransform: 'uppercase' }}>{TODAY}</Text>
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
            ) : unreadCount > 0 ? (
              <View style={[styles.dot, { backgroundColor: c.amber, borderColor: c.surface }]} />
            ) : null}
          </Pressable>
        </View>

        {isDriver ? (
          <DriverHome onOpen={setSheet} />
        ) : (
          <>
            <AlertsCard a={alerts} canFinance={can('finance')} canFleet={can('fleet')} />

            {can('finance') && (
              <View style={{ paddingHorizontal: spacing.lg }}>
                <Hero>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.heroLabel}>Saldo em caixa · realizado</Text>
                      <Text style={styles.heroBalance}>{financeKpis.balance}</Text>
                      <Text style={styles.heroSub}>A pagar em set · {financeKpis.toPayMonth}</Text>
                    </View>
                    <View style={{ paddingTop: 4 }}>
                      <Sparkline values={financeCashflow['6'].inc} color="#8fd0ff" width={88} height={42} />
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 22, marginTop: 16 }}>
                    <MiniStat label="Entradas" value={financeKpis.revenue} />
                    <MiniStat label="Saídas" value={financeKpis.expense} />
                    <MiniStat label="Pendente" value={financeKpis.toPayTotal} />
                  </View>
                </Hero>
              </View>
            )}

            {/* KPIs */}
            <View style={styles.grid}>
              {can('finance') && (
                <>
                  <KpiCard label="Entradas (pagas)" value={stats.hasFinance ? brl(stats.revenue) : financeKpis.revenue} trend={stats.hasFinance ? undefined : 'Jul + Ago'} trendUp
                    icon={<Badge bg={c.goodSoft} fg={c.good} name="trending-up" />}
                    spark={<Sparkline values={financeCashflow['6'].inc} color={c.good} width={52} height={22} />} />
                  <KpiCard label="Saídas (pagas)" value={stats.hasFinance ? brl(stats.expense) : financeKpis.expense} trend={stats.hasFinance ? undefined : 'Jul + Ago'}
                    icon={<Badge bg={c.badSoft} fg={c.bad} name="trending-down" />}
                    spark={<Sparkline values={financeCashflow['6'].exp} color={c.bad} width={52} height={22} />} />
                </>
              )}
              {can('fleet') && (
                <>
                  <KpiCard label="Rodados no mês" value={stats.hasFleet && stats.kmMonth > 0 ? kmFmt(stats.kmMonth) : kpis.kmMonth}
                    trend={stats.hasFleet && stats.kmMonth > 0 ? `${stats.tripsMonth} viage${stats.tripsMonth === 1 ? 'm' : 'ns'}` : '▲ 24 viagens'} trendUp
                    icon={<Badge bg={c.primarySoft} fg={c.primary} name="speedometer" />}
                    spark={<Sparkline values={operational.kmPerDay.values} color={c.primary} width={52} height={22} />} />
                  <KpiCard label="Veículos ativos" value={stats.hasFleet ? String(stats.vehiclesActive) : kpis.vehiclesActive}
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
                    <CashflowChart data={chartData} height={172} />
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
                      <MiniLegend color={c.good} label="Entradas" />
                      <MiniLegend color={c.bad} label="Saídas" />
                      <MiniLegend color={c.primary} label="Resultado" />
                      <MiniLegend color={c.muted2} label="Projeção" />
                    </View>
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
              {can('fleet') && <Qa icon="cloud-upload-outline" bg={c.primarySoft} fg={c.primary} label="CT-e" onPress={() => router.push('/importar-cte' as any)} />}
              {can('fleet') && <Qa icon="chatbubbles-outline" bg={c.goodSoft} fg={c.good} label="Assistente" onPress={() => router.push('/assistente' as any)} />}
            </View>

            {/* M2M ao vivo */}
            {can('fleet') && (
              <>
                <SectionHeader title="Trackwise M2M · ao vivo" action="Painel" onAction={() => router.push('/(tabs)/m2m')} />
                <View style={{ paddingHorizontal: spacing.lg }}>
                  <LinearGradient colors={[c.m2mFrom, c.m2mTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.m2m}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="radio-outline" size={20} color="#eafff6" />
                      <Text style={{ color: '#eafff6', fontFamily: font.bodyBold, fontSize: 14 }}>Conectividade da frota</Text>
                      <View style={styles.liveTag}>
                        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#5dffa8' }} />
                        <Text style={{ color: '#eafff6', fontFamily: font.bodyBold, fontSize: 10.5 }}>AO VIVO</Text>
                      </View>
                    </View>
                    <Text style={{ color: '#eafff6', fontFamily: font.display, fontSize: 15, marginTop: 12 }}>
                      {m2m.online} veículos online
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 18, marginTop: 12 }}>
                      <MiniStat label="Dados hoje" value={m2m.dataToday} light />
                      <MiniStat label="SIMs ativos" value={m2m.activeSims} light />
                      <MiniStat label="Latência" value={m2m.latency} light />
                    </View>
                  </LinearGradient>
                </View>
              </>
            )}

            {/* Top veículos */}
            {can('fleet') && (
              <>
                <SectionHeader title="Veículos mais custosos" action={stats.costly.length > 0 ? 'Rentabilidade' : 'Frota'} onAction={() => router.push((stats.costly.length > 0 ? '/rentabilidade' : '/(tabs)/frota') as any)} />
                <Card style={{ marginHorizontal: spacing.lg }}>
                  {costlyRows.map((v, i) => (
                    <Pressable key={v.key} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}
                      onPress={() => router.push((v.id ? `/veiculo/${v.id}` : '/rentabilidade') as any)}>
                      <View style={[styles.rank, { backgroundColor: c.surface2 }]}>
                        <Text style={{ fontFamily: font.display, color: c.muted }}>{i + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}{v.model ? ` · ${v.model}` : ''}</Text>
                        <Text style={{ fontSize: 11, color: c.muted }}>{v.sub}</Text>
                      </View>
                      <Text style={{ fontFamily: font.display, color: c.text }}>{v.right}</Text>
                    </Pressable>
                  ))}
                </Card>
              </>
            )}
          </>
        )}
      </ResponsiveScroll>

      <EntrySheet kind={sheet} onClose={() => setSheet(null)} />
    </View>
  );
}

function DriverHome({ onOpen }: { onOpen: (k: EntryKind) => void }) {
  const { c } = useTheme();
  const router = useRouter();
  return (
    <>
      <View style={[styles.offbanner, { backgroundColor: c.amberSoft }]}>
        <Ionicons name="cloud-offline-outline" size={16} color="#A06A00" />
        <Text style={{ color: '#A06A00', fontSize: 11.5, fontFamily: font.bodyBold, flex: 1 }}>
          Modo offline ativo · seus registros sincronizam sozinhos ao reconectar
        </Text>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: 12 }}>
        <LinearGradient colors={[c.heroFrom, c.heroTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.lg, padding: 18 }}>
          <Text style={{ color: '#AEBFE8', fontSize: 12, fontFamily: font.bodyBold }}>Veículo atual</Text>
          <Text style={{ color: '#fff', fontFamily: font.displayBold, fontSize: 22, marginTop: 4 }}>RTK-2F19 · Scania R450</Text>
          <Text style={{ color: '#BCCCF3', fontSize: 12.5, marginTop: 8 }}>Hodômetro atual: 418.320 km</Text>
        </LinearGradient>
      </View>

      <BigButton icon="play" bg={c.goodSoft} fg={c.good} title="Iniciar viagem" desc="Registra hodômetro de saída" onPress={() => onOpen('viagem')} />
      <BigButton icon="navigate" bg={c.primarySoft} fg={c.primary} title="Rastrear pelo celular" desc="Compartilha sua posição no mapa da frota" onPress={() => router.push('/rastrear' as any)} />
      <BigButton icon="chatbubbles-outline" bg={c.goodSoft} fg={c.good} title="Assistente da estrada" desc="Jornada, descanso, checklist, diesel e documentos" onPress={() => router.push('/assistente' as any)} />
      <BigButton icon="time-outline" bg={c.primarySoft} fg={c.primary} title="Registrar hodômetro" desc="Fim da viagem ou abastecimento" onPress={() => onOpen('hodometro')} />
      <BigButton icon="receipt-outline" bg={c.amberSoft} fg="#C9860C" title="Lançar despesa" desc="Combustível, pedágio, manutenção" onPress={() => onOpen('despesa')} />

      <SectionHeader title="Minhas viagens de hoje" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        <View style={styles.row}>
          <View style={[styles.rank, { backgroundColor: c.goodSoft }]}><Ionicons name="checkmark" size={18} color={c.good} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>São Paulo → Curitiba</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>408 km · concluída 08:12</Text>
          </View>
          <StatusPill status="on" />
        </View>
        <View style={[styles.row, { borderTopColor: c.line, borderTopWidth: 1 }]}>
          <View style={[styles.rank, { backgroundColor: c.amberSoft }]}><Ionicons name="sync" size={18} color={c.amber} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Curitiba → Joinville</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>em andamento · saída 13:40</Text>
          </View>
          <StatusPill status="mn" />
        </View>
      </Card>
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
});
