import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { useAuth, ROLE_CONFIG, Role } from '@/context/AuthContext';
import { Card, SectionHeader, StatusPill } from '@/components/ui';

const RBAC: { role: Role; emoji: string; desc: string }[] = [
  { role: 'admin', emoji: '👑', desc: 'Acesso total ao sistema' },
  { role: 'gestor', emoji: '🚛', desc: 'Frota, rotas e M2M' },
  { role: 'financeiro', emoji: '💰', desc: 'Caixa, projeções e relatórios' },
  { role: 'operador', emoji: '📍', desc: 'Input de hodômetro e viagens' },
];

export default function Perfil() {
  const { c, isDark, toggle } = useTheme();
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (!user) return null;

  const doLogout = async () => {
    await signOut();
    router.replace('/login');
  };

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <View style={{ paddingHorizontal: spacing.lg, paddingBottom: 6 }}>
        <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}>Perfil</Text>
        <Text style={{ fontSize: 12, color: c.muted }}>Conta & permissões</Text>
      </View>

      <Card style={{ marginHorizontal: spacing.lg, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <LinearGradient colors={['#2740A8', '#4F6BFF']} style={styles.avatar}>
          <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 18 }}>{user.initials}</Text>
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.display, fontSize: 16, color: c.text }}>{user.name}</Text>
          <Text style={{ fontSize: 12, color: c.muted }}>{user.email}</Text>
          <View style={{ backgroundColor: c.primarySoft, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginTop: 6 }}>
            <Text style={{ color: c.primary, fontFamily: font.bodyBold, fontSize: 10.5 }}>● {ROLE_CONFIG[user.role].short}</Text>
          </View>
        </View>
      </Card>

      <SectionHeader title="Perfis de acesso (RBAC)" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        {RBAC.map((r, i) => (
          <View key={r.role} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
            <View style={[styles.rIcon, { backgroundColor: c.surface2 }]}><Text style={{ fontSize: 16 }}>{r.emoji}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{ROLE_CONFIG[r.role].name}</Text>
              <Text style={{ fontSize: 11, color: c.muted }}>{r.desc}</Text>
            </View>
            {r.role === user.role ? <StatusPill status="on" /> : <Text style={{ color: c.muted2 }}>—</Text>}
          </View>
        ))}
      </Card>

      <SectionHeader title="Preferências" />
      <Card style={{ marginHorizontal: spacing.lg }}>
        <Pressable style={styles.row} onPress={toggle}>
          <View style={[styles.rIcon, { backgroundColor: c.surface2 }]}><Text style={{ fontSize: 16 }}>🌙</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Tema escuro</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>Alternar aparência</Text>
          </View>
          <View style={{ backgroundColor: isDark ? c.goodSoft : c.surface2, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20 }}>
            <Text style={{ color: isDark ? c.good : c.muted, fontFamily: font.bodyBold, fontSize: 10.5 }}>{isDark ? 'ativo' : 'toque'}</Text>
          </View>
        </Pressable>
        <View style={[styles.row, { borderTopColor: c.line, borderTopWidth: 1 }]}>
          <View style={[styles.rIcon, { backgroundColor: c.goodSoft }]}><Text style={{ fontSize: 16 }}>⟳</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>Modo offline</Text>
            <Text style={{ fontSize: 11, color: c.muted }}>Sincroniza ao reconectar</Text>
          </View>
          <StatusPill status="on" />
        </View>
      </Card>

      <Pressable style={[styles.logout, { backgroundColor: c.surface, borderColor: c.line }]} onPress={doLogout}>
        <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 15 }}>Sair da conta</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  rIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  logout: { marginHorizontal: spacing.lg, marginTop: 20, borderWidth: 1, borderRadius: 15, paddingVertical: 15, alignItems: 'center' },
});
