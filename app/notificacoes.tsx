import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { notifications as SEED, Notif, NotifKind } from '@/data/notifications';

export default function Notificacoes() {
  const { c } = useTheme();
  const router = useRouter();
  const [items, setItems] = useState<Notif[]>(SEED);
  const unread = items.filter((n) => n.unread).length;

  const tone = (k: NotifKind) => {
    switch (k) {
      case 'alert': return { bg: c.badSoft, fg: c.bad, ic: 'alert-circle' };
      case 'maintenance': return { bg: c.amberSoft, fg: '#C9860C', ic: 'construct' };
      case 'finance': return { bg: c.primarySoft, fg: c.primary, ic: 'cash' };
      default: return { bg: c.goodSoft, fg: c.good, ic: 'checkmark-circle' };
    }
  };

  const markAll = () => setItems((xs) => xs.map((n) => ({ ...n, unread: false })));
  const readOne = (id: string) => setItems((xs) => xs.map((n) => (n.id === id ? { ...n, unread: false } : n)));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="ALERTAS"
          title="Notificações"
          subtitle={unread ? `${unread} não lida${unread > 1 ? 's' : ''}` : 'Tudo em dia'}
          right={
            <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={18} color={c.text} />
            </Pressable>
          }
        />

        {unread > 0 ? (
          <Pressable onPress={markAll} style={{ alignSelf: 'flex-end', marginHorizontal: spacing.lg, marginBottom: 8 }} hitSlop={8}>
            <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 12.5 }}>Marcar todas como lidas</Text>
          </Pressable>
        ) : null}

        {items.length === 0 ? (
          <View style={{ marginHorizontal: spacing.lg }}>
            <Card><EmptyState icon="notifications-off-outline" title="Sem notificações" subtitle="Você será avisado sobre alertas, contas e viagens aqui." /></Card>
          </View>
        ) : (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 8 }}>
            {items.map((n, i) => {
              const t = tone(n.kind);
              return (
                <Pressable key={n.id} onPress={() => readOne(n.id)}
                  style={({ pressed }) => [styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }, { backgroundColor: pressed ? c.surface2 : n.unread ? c.primarySoft + '55' : 'transparent' }]}>
                  <View style={[styles.ic, { backgroundColor: t.bg }]}><Ionicons name={t.ic as any} size={18} color={t.fg} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{n.title}</Text>
                    <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 1 }}>{n.desc}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 5 }}>
                    <Text style={{ fontSize: 10, color: c.muted2 }}>{n.when}</Text>
                    {n.unread ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.primary }} /> : null}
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
