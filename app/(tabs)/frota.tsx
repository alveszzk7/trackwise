import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, StatusPill, ScreenHeader, EmptyState } from '@/components/ui';
import { TruckIcon } from '@/components/TruckIcon';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { SkeletonList } from '@/components/Skeleton';
import { EntrySheet } from '@/components/EntrySheet';
import { useReady } from '@/hooks/useReady';
import { vehicles, VehicleStatus } from '@/data/mock';

const FILTERS: { label: string; match: VehicleStatus | 'all' }[] = [
  { label: 'Todos', match: 'all' },
  { label: 'Rodando', match: 'on' },
  { label: 'Manutenção', match: 'mn' },
];

export default function Frota() {
  const { c } = useTheme();
  const router = useRouter();
  const [filter, setFilter] = useState<VehicleStatus | 'all'>('all');
  const [sheet, setSheet] = useState(false);
  const ready = useReady();

  const list = useMemo(() => (filter === 'all' ? vehicles : vehicles.filter((v) => v.status === filter)), [filter]);
  // Subtítulo derivado dos dados reais — antes era um texto fixo ("22 veículos ·
  // 4 em manutenção") que não batia com a lista exibida.
  const inMaintenance = useMemo(() => vehicles.filter((v) => v.status === 'mn').length, []);
  const subtitle = `${vehicles.length} ${vehicles.length === 1 ? 'veículo' : 'veículos'}${
    inMaintenance > 0 ? ` · ${inMaintenance} em manutenção` : ''
  }`;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader eyebrow="FROTA" title="Frota" subtitle={subtitle}
          right={
            <Pressable style={[styles.addBtn, { backgroundColor: c.primary }]} onPress={() => setSheet(true)}>
              <Ionicons name="add" size={15} color="#fff" />
              <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 12 }}>Veículo</Text>
            </Pressable>
          } />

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

        {/* Atalhos de gestão (só admin/gestor têm acesso a esta aba) */}
        <Pressable
          onPress={() => router.push('/manutencao' as any)}
          accessibilityRole="button"
          accessibilityLabel="Manutenção preventiva"
          accessibilityHint="Abre o status de manutenção da frota"
          style={({ pressed }) => [styles.evalBtn, { backgroundColor: c.primarySoft, marginHorizontal: spacing.lg }, pressed && { opacity: 0.75 }]}
        >
          <Ionicons name="construct" size={17} color={c.primary} />
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Manutenção preventiva</Text>
          <Ionicons name="chevron-forward" size={15} color={c.primary} style={{ marginLeft: 'auto' }} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/avaliacao' as any)}
          accessibilityRole="button"
          accessibilityLabel="Avaliação de motoristas"
          accessibilityHint="Abre a nota e o ranking dos motoristas"
          style={({ pressed }) => [styles.evalBtn, { backgroundColor: c.primarySoft, marginHorizontal: spacing.lg, marginTop: 8 }, pressed && { opacity: 0.75 }]}
        >
          <Ionicons name="ribbon" size={17} color={c.primary} />
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Avaliação de motoristas</Text>
          <Ionicons name="chevron-forward" size={15} color={c.primary} style={{ marginLeft: 'auto' }} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/documentos' as any)}
          accessibilityRole="button"
          accessibilityLabel="Documentos e vencimentos"
          accessibilityHint="Abre os documentos da frota com aviso de vencimento"
          style={({ pressed }) => [styles.evalBtn, { backgroundColor: c.primarySoft, marginHorizontal: spacing.lg, marginTop: 8 }, pressed && { opacity: 0.75 }]}
        >
          <Ionicons name="document-text" size={17} color={c.primary} />
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 13 }}>Documentos e vencimentos</Text>
          <Ionicons name="chevron-forward" size={15} color={c.primary} style={{ marginLeft: 'auto' }} />
        </Pressable>

        {!ready ? (
          <View style={{ marginHorizontal: spacing.lg, marginTop: 14 }}><SkeletonList rows={5} /></View>
        ) : list.length === 0 ? (
          <View style={{ marginHorizontal: spacing.lg, marginTop: 14 }}>
            <Card>
              <EmptyState icon="bus-outline" title="Nenhum veículo" subtitle="Ajuste o filtro ou cadastre um novo veículo na frota." actionLabel="Cadastrar veículo" onAction={() => setSheet(true)} />
            </Card>
          </View>
        ) : (
          <Card style={{ marginHorizontal: spacing.lg, marginTop: 14 }}>
            {list.map((v, i) => {
              const fuelColor = v.fuel <= 35 ? c.bad : v.fuel <= 60 ? c.amber : c.good;
              return (
                <Pressable key={v.id} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]} onPress={() => router.push(`/veiculo/${v.id}`)}>
                  <View style={styles.rowTop}>
                    <View style={[styles.icon, { backgroundColor: c.primarySoft }]}>
                      <TruckIcon size={24} color={c.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>{v.plate}</Text>
                      <Text style={{ fontSize: 11, color: c.muted }} numberOfLines={1}>{v.model} · {v.kmMonth} km</Text>
                    </View>
                    <StatusPill status={v.status} />
                  </View>

                  <View style={styles.metaRow}>
                    <Ionicons name="person-outline" size={13} color={c.muted2} />
                    <Text style={styles.metaTxt} numberOfLines={1}>{v.driver}</Text>
                    <Ionicons name="location-outline" size={13} color={c.muted2} style={{ marginLeft: 6 }} />
                    <Text style={[styles.metaTxt, { flex: 1 }]} numberOfLines={1}>{v.location}</Text>
                    <Ionicons name="speedometer-outline" size={13} color={c.muted2} />
                    <Text style={styles.metaTxt}>{v.speed}</Text>
                  </View>

                  <View style={styles.fuelRow}>
                    <Ionicons name="water-outline" size={13} color={fuelColor} />
                    <View style={[styles.fuelTrack, { backgroundColor: c.surface2 }]}>
                      <View style={{ width: `${v.fuel}%`, height: '100%', borderRadius: 4, backgroundColor: fuelColor }} />
                    </View>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: c.text, width: 34, textAlign: 'right' }}>{v.fuel}%</Text>
                  </View>
                </Pressable>
              );
            })}
          </Card>
        )}
      </ResponsiveScroll>

      <EntrySheet kind={sheet ? 'veiculo' : null} onClose={() => setSheet(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: 6 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  evalBtn: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 14, marginTop: 12 },
  row: { paddingVertical: 13, paddingHorizontal: 16, gap: 9 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaTxt: { fontSize: 10.5, color: '#6a7793', fontFamily: font.body },
  fuelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fuelTrack: { flex: 1, height: 6, borderRadius: 4, overflow: 'hidden' },
});
