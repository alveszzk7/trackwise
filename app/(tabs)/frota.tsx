import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, StatusPill } from '@/components/ui';
import { TruckIcon } from '@/components/TruckIcon';
import { EntrySheet } from '@/components/EntrySheet';
import { vehicles, VehicleStatus } from '@/data/mock';

const FILTERS: { label: string; match: VehicleStatus | 'all' }[] = [
  { label: 'Todos', match: 'all' },
  { label: 'Rodando', match: 'on' },
  { label: 'Manutenção', match: 'mn' },
];

export default function Frota() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<VehicleStatus | 'all'>('all');
  const [sheet, setSheet] = useState(false);

  const list = useMemo(() => (filter === 'all' ? vehicles : vehicles.filter((v) => v.status === filter)), [filter]);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}>Frota</Text>
            <Text style={{ fontSize: 12, color: c.muted }}>22 veículos · 4 em manutenção</Text>
          </View>
          <Pressable style={[styles.addBtn, { backgroundColor: c.primarySoft }]} onPress={() => setSheet(true)}>
            <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 11 }}>+ Veículo</Text>
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: spacing.lg, paddingTop: 8 }}>
          <View style={{ flexDirection: 'row', backgroundColor: c.surface2, borderColor: c.line, borderWidth: 1, borderRadius: 12, padding: 3, gap: 3 }}>
            {FILTERS.map((f) => {
              const on = f.match === filter;
              return (
                <Pressable key={f.label} onPress={() => setFilter(f.match)} style={{ flex: 1, paddingVertical: 6, borderRadius: 9, backgroundColor: on ? c.surface : 'transparent', alignItems: 'center' }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: on ? c.primary : c.muted }}>{f.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Card style={{ marginHorizontal: spacing.lg, marginTop: 14 }}>
          {list.length === 0 ? (
            <Text style={{ padding: 24, textAlign: 'center', color: c.muted, fontFamily: font.bodyBold }}>Nenhum veículo</Text>
          ) : (
            list.map((v, i) => (
              <Pressable key={v.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push(`/veiculo/${v.id}`)}>
                <View style={[styles.icon, { backgroundColor: c.primarySoft }]}>
                  <TruckIcon size={24} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}</Text>
                  <Text style={{ fontSize: 11, color: c.muted }}>{v.model} · {v.kmMonth} km</Text>
                </View>
                <StatusPill status={v.status} />
              </Pressable>
            ))
          )}
        </Card>
      </ScrollView>

      <EntrySheet kind={sheet ? 'veiculo' : null} onClose={() => setSheet(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: 6 },
  addBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
