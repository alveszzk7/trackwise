import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, KpiCard, ScreenHeader } from '@/components/ui';
import { BarChart } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { Avatar } from '@/components/Avatar';
import { TruckIcon } from '@/components/TruckIcon';
import { operational, maintenance } from '@/data/mock';
import { drivers, ratingOf, ratingLabel } from '@/data/drivers';
import { exportOperationReport } from '@/services/report';

const TODAY = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });

export default function Operacao() {
  const { c } = useTheme();
  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const ranked = [...drivers].sort((a, b) => b.score - a.score);
  const ratingColor = (s: number) => (s >= 85 ? c.good : s >= 70 ? c.amber : c.bad);

  const doExport = async () => {
    setExporting(true);
    try {
      await exportOperationReport();
    } catch {
      Alert.alert('Ops', 'Não foi possível gerar o relatório operacional.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader eyebrow="TEMPO REAL" title="Operação" subtitle={`Frota · ${TODAY}`}
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View
                accessible
                accessibilityRole="text"
                accessibilityLabel="Dados em tempo real, ao vivo"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.goodSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.good }} />
                <Text style={{ color: c.good, fontFamily: font.bodyBold, fontSize: 10.5 }}>AO VIVO</Text>
              </View>
              <Pressable
                onPress={doExport}
                disabled={exporting}
                accessibilityRole="button"
                accessibilityLabel="Exportar relatório operacional em PDF"
                accessibilityHint="Gera um PDF com motoristas, quilometragem e manutenções e abre o compartilhamento"
                accessibilityState={{ disabled: exporting, busy: exporting }}
                hitSlop={8}
                style={[styles.iconBtn, { backgroundColor: c.surface, borderColor: c.line }]}>
                {exporting ? <ActivityIndicator size="small" color={c.primary} /> : <Ionicons name="download-outline" size={18} color={c.text} />}
              </Pressable>
            </View>
          } />

        {/* KPIs operacionais */}
        <View style={styles.grid}>
          {operational.cards.map((k) => (
            <KpiCard key={k.label} label={k.label} value={k.value} trend={k.trend} trendUp={k.up} />
          ))}
        </View>

        {/* Margem por viagem — o número que define o negócio */}
        <SectionHeader title="Viagens & margem" action="Ver todas" onAction={() => router.push('/viagens' as any)} />
        <Pressable
          onPress={() => router.push('/viagens' as any)}
          accessibilityRole="button"
          accessibilityLabel="Ver lucro por frete"
          accessibilityHint="Abre a lista de viagens com margem, custo por km e diesel"
          style={({ pressed }) => [pressed && { opacity: 0.7 }]}
        >
          <Card style={{ marginHorizontal: spacing.lg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: c.goodSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="trending-up" size={22} color={c.good} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>Lucro por frete</Text>
              <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 1 }}>Receita − diesel − pedágio, viagem a viagem</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.muted2} />
          </Card>
        </Pressable>

        {/* Ranking de motoristas */}
        <SectionHeader title="Desempenho dos motoristas" action="Ver todos" onAction={() => router.push(`/motorista/${ranked[0].id}` as any)} />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {ranked.map((d, i) => {
            const col = ratingColor(d.score);
            return (
              <Pressable key={d.id} onPress={() => router.push(`/motorista/${d.id}` as any)}
                accessibilityRole="button"
                accessibilityLabel={`${i + 1}º lugar, ${d.name}, veículo ${d.vehicle}, ${d.trips} viagens, nota ${d.score}, ${ratingLabel[ratingOf(d.score)]}`}
                accessibilityHint="Abre o desempenho detalhado do motorista"
                style={({ pressed }) => [styles.drow, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, pressed && { opacity: 0.7 }]}>
                <Text style={{ fontFamily: font.display, fontSize: 13, color: c.muted2, width: 16 }}>{i + 1}</Text>
                <Avatar initials={d.initials} size={38} radius={12} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{d.name}</Text>
                  <Text style={{ fontSize: 11, color: c.muted }}>{d.vehicle} · {d.trips} viagens</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: font.display, fontSize: 16, color: col }}>{d.score}</Text>
                  <Text style={{ fontSize: 9.5, color: col, fontFamily: font.bodyBold }}>{ratingLabel[ratingOf(d.score)]}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={c.muted2} />
              </Pressable>
            );
          })}
        </Card>

        {/* Km por dia */}
        <SectionHeader title="Km por dia · semana" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ padding: 14, paddingBottom: 8 }}>
            <Text style={{ fontFamily: font.display, fontSize: 20, color: c.text }}>18.402 km</Text>
            <Text style={{ fontSize: 11.5, color: c.muted, marginBottom: 8 }}>hoje · pico da semana</Text>
            <BarChart {...operational.kmPerDay} />
          </View>
        </Card>

        {/* Manutenções próximas */}
        <SectionHeader title="Manutenções próximas" action={exporting ? 'Gerando…' : 'Exportar PDF'} onAction={doExport} />
        <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
          {maintenance.map((m, i) => {
            const overdue = m.status === 'vencida';
            return (
              <View key={i} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                <View style={[styles.icon, { backgroundColor: overdue ? c.badSoft : c.primarySoft }]}>
                  {overdue ? (
                    <Ionicons name="warning" size={18} color={c.bad} />
                  ) : (
                    <Ionicons name="construct-outline" size={18} color={c.primary} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{m.vehicle} · {m.service}</Text>
                  <Text style={{ fontSize: 11.5, color: overdue ? c.bad : c.muted, marginTop: 1 }}>
                    {overdue ? 'Vencida' : 'Prevista'} · {m.when}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: overdue ? c.badSoft : c.surface2 }]}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: overdue ? c.bad : c.muted }}>{m.when}</Text>
                </View>
              </View>
            );
          })}
        </Card>

        {/* Rodapé com marca */}
        <View style={{ alignItems: 'center', paddingTop: 16, opacity: 0.5, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          <TruckIcon size={16} color={c.muted} />
          <Text style={{ fontSize: 11, color: c.muted, fontFamily: font.bodyBold }}>Trackwise · operação da frota</Text>
        </View>
      </ResponsiveScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: spacing.lg, paddingTop: 8 },
  drow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20 },
  iconBtn: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
