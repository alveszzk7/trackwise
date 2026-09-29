import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { useNotifications, type NotifKind } from '@/hooks/useNotifications';
import { dbEnabled } from '@/services/db';
import { notifications as SEED } from '@/data/notifications';

export default function Notificacoes() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, can } = useAuth();
  const finance = can('finance');
  const fleet = can('fleet');

  const { loading, items } = useNotifications({ finance, fleet });

  // Fallback: sem banco configurado, mostra o mock só para não ficar vazio na demo.
  const list = useMemo(() => {
    if (dbEnabled) return items.map((n) => ({ id: n.id, kind: n.kind, title: n.title, desc: n.desc, when: n.when, route: n.route as string | undefined }));
    return SEED.map((n) => ({ id: n.id, kind: n.kind as NotifKind, title: n.title, desc: n.desc, when: n.when, route: undefined as string | undefined }));
  }, [items]);

  const tone = (k: NotifKind) => {
    switch (k) {
      case 'alert': return { bg: c.badSoft, fg: c.bad, ic: 'alert-circle' };
      case 'maintenance': return { bg: c.amberSoft, fg: '#C9860C', ic: 'construct' };
      case 'finance': return { bg: c.primarySoft, fg: c.primary, ic: 'cash' };
      default: return { bg: c.goodSoft, fg: c.good, ic: 'checkmark-circle' };
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="ALERTAS"
          title="Notificações"
          subtitle={loading ? 'Carregando…' : list.length ? `${list.length} pendência${list.length > 1 ? 's' : ''}` : 'Tudo em dia'}
          right={
            <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={18} color={c.text} />
            </Pressable>
          }
        />

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={c.primary} />
        ) : list.length === 0 ? (
          <View style={{ marginHorizontal: spacing.lg }}>
            <Card><EmptyState icon="checkmark-done-circle-outline" title="Tudo em dia" subtitle="Sem contas, manutenções ou documentos pendentes no momento." /></Card>
          </View>
        ) : (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
            {list.map((n, i) => {
              const t = tone(n.kind);
              return (
                <Pressable key={n.id} onPress={() => { if (n.route) router.push(n.route as any); }}
                  accessibilityRole="button" accessibilityLabel={`${n.title}. ${n.desc}. ${n.when}`}
                  style={({ pressed }) => [styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, pressed && { backgroundColor: c.surface2 }]}>
                  <View style={[styles.ic, { backgroundColor: t.bg }]}><Ionicons name={t.ic as any} size={18} color={t.fg} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{n.title}</Text>
                    <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 1 }}>{n.desc}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 5 }}>
                    <Text style={{ fontSize: 10, color: c.muted2 }}>{n.when}</Text>
                    {n.route ? <Ionicons name="chevron-forward" size={14} color={c.muted2} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </Card>
        )}
      </ResponsiveScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  ic: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
