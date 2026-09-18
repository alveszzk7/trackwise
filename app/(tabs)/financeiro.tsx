import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, SectionHeader, Hero } from '@/components/ui';
import { Donut } from '@/components/Charts';
import { EntrySheet, EntryKind } from '@/components/EntrySheet';
import { expenseCategories, transactions, kpis } from '@/data/mock';

export default function Financeiro() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<EntryKind | null>(null);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: spacing.lg, paddingBottom: 6 }}>
          <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}>Financeiro</Text>
          <Text style={{ fontSize: 12, color: c.muted }}>Fluxo de caixa & projeções</Text>
        </View>

        <View style={{ paddingHorizontal: spacing.lg, marginTop: 6 }}>
          <Hero>
            <Text style={{ fontSize: 12, color: '#A9BEF0', fontFamily: font.bodyBold }}>Projeção de saldo · 30 dias · motor de IA</Text>
            <Text style={{ fontFamily: font.displayBold, fontSize: 34, color: '#fff', marginVertical: 4 }}>{kpis.projection}</Text>
            <Text style={{ fontSize: 12, color: '#BCCCF3' }}>▲ 19,8% tendência positiva</Text>
          </Hero>
        </View>

        <SectionHeader title="Despesas por categoria" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 }}>
            <Donut data={expenseCategories} centerTop="R$227k" centerBottom="no mês" />
            <View style={{ flex: 1, gap: 9 }}>
              {expenseCategories.map((e) => (
                <View key={e.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: e.color }} />
                  <Text style={{ fontSize: 12, color: c.text, fontFamily: font.body }}>{e.name}</Text>
                  <Text style={{ marginLeft: 'auto', fontFamily: font.display, color: c.text }}>{e.pct}%</Text>
                </View>
              ))}
            </View>
          </View>
        </Card>

        <SectionHeader title="Movimentações recentes" action="Exportar" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {transactions.map((t, i) => (
            <View key={t.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
              <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: t.positive ? c.goodSoft : c.badSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={t.positive ? 'arrow-up' : 'arrow-down'} size={17} color={t.positive ? c.good : c.bad} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{t.title}</Text>
                <Text style={{ fontSize: 11, color: c.muted }}>{t.date}</Text>
              </View>
              <Text style={{ fontFamily: font.display, fontSize: 13.5, color: t.positive ? c.good : c.text }}>{t.value}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>

      <EntrySheet kind={sheet} onClose={() => setSheet(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
});
