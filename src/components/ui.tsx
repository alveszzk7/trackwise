import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, spacing, radius, font } from '@/theme/ThemeContext';
import type { VehicleStatus } from '@/data/mock';

/** Estado vazio: ícone + título + subtítulo + ação opcional. */
export function EmptyState({ icon, title, subtitle, actionLabel, onAction }: { icon: any; title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24, gap: 6 }}>
      <View style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: c.surface2, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
        <Ionicons name={icon} size={26} color={c.muted2} />
      </View>
      <Text style={{ fontFamily: font.bodyBold, fontSize: 14.5, color: c.text }}>{title}</Text>
      {subtitle ? <Text style={{ fontSize: 12.5, color: c.muted, textAlign: 'center', lineHeight: 18, maxWidth: 260 }}>{subtitle}</Text> : null}
      {actionLabel ? (
        <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={actionLabel} style={{ marginTop: 8, backgroundColor: c.primarySoft, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 }}>
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12.5 }}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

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
      <Text accessibilityRole="header" style={[styles.secTitle, { color: c.text }]}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={action} hitSlop={8}>
          <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Cabeçalho de tela padrão: eyebrow (rótulo em maiúsculas) + título + subtítulo + slot à direita. */
export function ScreenHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={styles.screenHead}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={[styles.eyebrow, { color: c.muted2 }]}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" style={[styles.screenTitle, { color: c.text }]}>{title}</Text>
        {subtitle ? <Text style={{ fontSize: 12, color: c.muted, marginTop: 2 }}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function KpiCard({
  label,
  value,
  trend,
  trendUp,
  icon,
  spark,
}: {
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon?: React.ReactNode;
  spark?: React.ReactNode;
}) {
  const { c } = useTheme();
  return (
    <Card style={{ flexGrow: 1, flexBasis: '47%', padding: 14 }}>
      <View accessible accessibilityRole="text" accessibilityLabel={`${label}: ${value}${trend ? `. ${trend}` : ''}`}>
        {(icon || spark) ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            {icon}
            {spark ? <View style={{ opacity: 0.9 }}>{spark}</View> : null}
          </View>
        ) : null}
        <Text style={{ fontFamily: font.display, fontSize: 19, color: c.text, marginTop: (icon || spark) ? 8 : 0 }}>{value}</Text>
        <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: c.muted, marginTop: 1 }}>{label}</Text>
        {trend ? (
          <Text style={{ fontFamily: font.bodyBold, fontSize: 11, marginTop: 6, color: trendUp ? c.good : c.bad }}>
            {trend}
          </Text>
        ) : null}
      </View>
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
    <View accessible accessibilityRole="text" accessibilityLabel={`Status: ${map.label}`} style={[styles.pill, { backgroundColor: map.bg }]}>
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
  screenHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.lg, paddingBottom: 8 },
  eyebrow: { fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 1.5, marginBottom: 1 },
  screenTitle: { fontFamily: font.display, fontSize: 22 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  hero: { borderRadius: radius.xl, padding: 20, overflow: 'hidden' },
});
