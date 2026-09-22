import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, KpiCard, ScreenHeader } from '@/components/ui';
import { BarChart } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { TruckIcon } from '@/components/TruckIcon';
import { operational, maintenance } from '@/data/mock';

const TODAY = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });

export default function Operacao() {
  const { c } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader eyebrow="TEMPO REAL" title="Operação" subtitle={`Frota · ${TODAY}`}
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.goodSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.good }} />
              <Text style={{ color: c.good, fontFamily: font.bodyBold, fontSize: 10.5 }}>AO VIVO</Text>
            </View>
          } />

        {/* KPIs operacionais */}
        <View style={styles.grid}>
          {operational.cards.map((k) => (
            <KpiCard key={k.label} label={k.label} value={k.value} trend={k.trend} trendUp={k.up} />
          ))}
        </View>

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
        <SectionHeader title="Manutenções próximas" action="Agenda" />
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20 },
});
