import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, spacing, radius, font } from '@/theme/ThemeContext';
import type { VehicleStatus } from '@/data/mock';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { c } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }, style]}>{children}</View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { c } = useTheme();
  return (
    <View style={styles.sec}>
      <Text style={[styles.secTitle, { color: c.text }]}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function KpiCard({
  label,
  value,
  trend,
  trendUp,
  icon,
}: {
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon?: React.ReactNode;
}) {
  const { c } = useTheme();
  return (
    <Card style={{ flexGrow: 1, flexBasis: '47%', padding: 14 }}>
      {icon}
      <Text style={{ fontFamily: font.display, fontSize: 19, color: c.text, marginTop: icon ? 8 : 0 }}>{value}</Text>
      <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: c.muted, marginTop: 1 }}>{label}</Text>
      {trend ? (
        <Text style={{ fontFamily: font.bodyBold, fontSize: 11, marginTop: 6, color: trendUp ? c.good : c.bad }}>
          {trend}
        </Text>
      ) : null}
    </Card>
  );
}

export function StatusPill({ status }: { status: VehicleStatus }) {
  const { c } = useTheme();
  const map = {
    on: { fg: c.good, bg: c.goodSoft, label: 'online' },
    off: { fg: c.muted, bg: c.surface2, label: 'offline' },
    mn: { fg: c.amber, bg: c.amberSoft, label: 'manutenção' },
  }[status];
  return (
    <View style={[styles.pill, { backgroundColor: map.bg }]}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: map.fg }} />
      <Text style={{ color: map.fg, fontFamily: font.bodyBold, fontSize: 10.5 }}>{map.label}</Text>
    </View>
  );
}

export function Hero({ children, colors }: { children: React.ReactNode; colors?: [string, string] }) {
  const { c } = useTheme();
  return (
    <LinearGradient
      colors={colors ?? [c.heroFrom, c.heroTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg },
  sec: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  secTitle: { fontFamily: font.display, fontSize: 15.5 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  hero: { borderRadius: radius.xl, padding: 20, overflow: 'hidden' },
});
