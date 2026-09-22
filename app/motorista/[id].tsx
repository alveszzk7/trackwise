import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, SectionHeader, ScreenHeader } from '@/components/ui';
import { Avatar } from '@/components/Avatar';
import { RingProgress } from '@/components/Charts';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { drivers, ratingOf, ratingLabel } from '@/data/drivers';

export default function DriverDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const router = useRouter();
  const d = drivers.find((x) => x.id === id);
  if (!d) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  const col = d.score >= 85 ? c.good : d.score >= 70 ? c.amber : c.bad;
  const metrics: { label: string; value: number; icon: any }[] = [
    { label: 'Segurança', value: d.metrics.seguranca, icon: 'shield-checkmark-outline' },
    { label: 'Economia', value: d.metrics.economia, icon: 'leaf-outline' },
    { label: 'Pontualidade', value: d.metrics.pontualidade, icon: 'time-outline' },
    { label: 'Condução', value: d.metrics.conducao, icon: 'car-outline' },
  ];
  const mColor = (v: number) => (v >= 85 ? c.good : v >= 65 ? c.amber : c.bad);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="MOTORISTA"
          title={d.name}
          subtitle={`${d.vehicle} · ${d.trips} viagens · ${d.kmMonth} km`}
          right={
            <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={18} color={c.text} />
            </Pressable>
          }
        />

        {/* Nota */}
        <Card style={{ marginHorizontal: spacing.lg, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ width: 92, height: 92, alignItems: 'center', justifyContent: 'center' }}>
            <RingProgress value={d.score} size={92} stroke={9} color={col} />
            <View style={{ position: 'absolute', alignItems: 'center' }}>
              <Text style={{ fontFamily: font.displayBold, fontSize: 26, color: c.text }}>{d.score}</Text>
              <Text style={{ fontSize: 9, color: c.muted }}>de 100</Text>
            </View>
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <Avatar initials={d.initials} size={40} radius={13} />
            <View style={[styles.rate, { backgroundColor: col + '22' }]}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: col }} />
              <Text style={{ color: col, fontFamily: font.bodyBold, fontSize: 12 }}>{ratingLabel[ratingOf(d.score)]}</Text>
            </View>
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles-outline" size={12} color={c.primary} />
              <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 10.5 }}>Avaliação assistida por IA · em breve</Text>
            </View>
          </View>
        </Card>

        {/* Métricas */}
        <SectionHeader title="Indicadores" />
        <Card style={{ marginHorizontal: spacing.lg, padding: 16, gap: 14 }}>
          {metrics.map((m) => (
            <View key={m.label}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Ionicons name={m.icon} size={15} color={c.muted} />
                <Text style={{ fontFamily: font.bodyBold, fontSize: 12.5, color: c.text, flex: 1 }}>{m.label}</Text>
                <Text style={{ fontFamily: font.display, fontSize: 13, color: mColor(m.value) }}>{m.value}</Text>
              </View>
              <View style={{ height: 6, borderRadius: 4, backgroundColor: c.surface2, overflow: 'hidden' }}>
                <View style={{ width: `${m.value}%`, height: '100%', borderRadius: 4, backgroundColor: mColor(m.value) }} />
              </View>
            </View>
          ))}
        </Card>

        {/* Pontos fortes */}
        <SectionHeader title="Pontos fortes" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {d.pros.map((p, i) => (
            <View key={i} style={[styles.li, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
              <View style={[styles.liIc, { backgroundColor: c.goodSoft }]}><Ionicons name="checkmark" size={16} color={c.good} /></View>
              <Text style={{ flex: 1, fontSize: 13, color: c.text, fontFamily: font.body }}>{p}</Text>
            </View>
          ))}
        </Card>

        {/* A melhorar */}
        <SectionHeader title="A melhorar" />
        <Card style={{ marginHorizontal: spacing.lg }}>
          {d.cons.map((p, i) => (
            <View key={i} style={[styles.li, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
              <View style={[styles.liIc, { backgroundColor: c.amberSoft }]}><Ionicons name="alert" size={16} color="#C9860C" /></View>
              <Text style={{ flex: 1, fontSize: 13, color: c.text, fontFamily: font.body }}>{p}</Text>
            </View>
          ))}
        </Card>

        {/* Eventos */}
        <SectionHeader title="Eventos recentes" />
        <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
          {d.events.map((e, i) => {
            const tone = e.kind === 'good' ? { bg: c.goodSoft, fg: c.good, ic: 'checkmark-circle' }
              : e.kind === 'warn' ? { bg: c.amberSoft, fg: '#C9860C', ic: 'warning' }
              : { bg: c.badSoft, fg: c.bad, ic: 'alert-circle' };
            return (
              <View key={i} style={[styles.li, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                <View style={[styles.liIc, { backgroundColor: tone.bg }]}><Ionicons name={tone.ic as any} size={16} color={tone.fg} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, color: c.text, fontFamily: font.bodyBold }}>{e.label}</Text>
                  <Text style={{ fontSize: 11, color: c.muted }}>{e.when}</Text>
                </View>
              </View>
            );
          })}
        </Card>
      </ResponsiveScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  aiBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  li: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12, paddingHorizontal: 16 },
  liIc: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
