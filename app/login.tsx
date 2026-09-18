import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { useAuth, Role, ROLE_CONFIG } from '@/context/AuthContext';
import { font, radius } from '@/theme/ThemeContext';

const ROLE_META: { role: Role; emoji: string; tint: string; desc: string }[] = [
  { role: 'admin', emoji: '👑', tint: 'rgba(51,85,255,.22)', desc: 'Acesso total ao sistema' },
  { role: 'gestor', emoji: '🚛', tint: 'rgba(255,176,32,.22)', desc: 'Frota, rotas, viagens e M2M' },
  { role: 'financeiro', emoji: '💰', tint: 'rgba(18,183,106,.22)', desc: 'Caixa, projeções e relatórios' },
  { role: 'operador', emoji: '📍', tint: 'rgba(154,166,191,.22)', desc: 'Viagens e hodômetro (offline)' },
];

export default function Login() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signInWithGoogle, signInAs } = useAuth();
  const [loading, setLoading] = useState(false);

  const finish = () => router.replace('/(tabs)');

  const onGoogle = async () => {
    setLoading(true);
    setTimeout(async () => {
      await signInWithGoogle();
      finish();
    }, 900);
  };

  const onRole = async (role: Role) => {
    await signInAs(role);
    finish();
  };

  return (
    <LinearGradient colors={['#0A1A3C', '#12275C', '#1B3F8F']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 44, paddingBottom: insets.bottom + 24, paddingHorizontal: 26 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Marca */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <LinearGradient colors={['#3355FF', '#5B78FF']} style={styles.logo}>
            <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
              <Path d="M3 13l2-5h9l3 4h4v4h-2" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              <Circle cx={7} cy={17} r={2} stroke="#fff" strokeWidth={2} />
              <Circle cx={17} cy={17} r={2} stroke="#fff" strokeWidth={2} />
            </Svg>
          </LinearGradient>
          <View>
            <Text style={{ fontFamily: font.displayBold, fontSize: 26, color: '#fff' }}>Trackwise</Text>
            <Text style={{ fontSize: 12.5, color: '#9FB4E6' }}>Gestão de frota & M2M</Text>
          </View>
        </View>

        <Text style={styles.h1}>Sua operação sob controle, em tempo real.</Text>
        <Text style={styles.lead}>
          Fluxo de caixa, custo por quilômetro e telemetria da frota — tudo em um só app, mesmo offline.
        </Text>

        {/* Google SSO */}
        <Pressable style={styles.gbtn} onPress={onGoogle} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#3355FF" />
          ) : (
            <Svg width={21} height={21} viewBox="0 0 24 24">
              <Path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-7.9Z" />
              <Path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.8A11 11 0 0 0 12 23Z" />
              <Path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2a11 11 0 0 0 0 9.8l3.7-2.8Z" />
              <Path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.7l3.1-3.1A11 11 0 0 0 2 7.1l3.7 2.8C6.6 7.3 9.1 5.4 12 5.4Z" />
            </Svg>
          )}
          <Text style={{ fontFamily: font.bodyBold, fontSize: 14.5, color: '#1F2430' }}>
            {loading ? 'Autenticando...' : 'Continuar com Google'}
          </Text>
        </Pressable>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={{ color: '#8195C6', fontSize: 11, fontFamily: font.bodyBold }}>ou entre com um perfil</Text>
          <View style={styles.orLine} />
        </View>

        {/* Perfis RBAC */}
        <View style={{ gap: 11 }}>
          {ROLE_META.map((m) => (
            <Pressable key={m.role} style={styles.roleCard} onPress={() => onRole(m.role)}>
              <View style={[styles.roleIcon, { backgroundColor: m.tint }]}>
                <Text style={{ fontSize: 22 }}>{m.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bodyBold, fontSize: 14.5, color: '#fff' }}>{ROLE_CONFIG[m.role].name}</Text>
                <Text style={{ fontSize: 11.5, color: '#A9BCE8', marginTop: 2 }}>{m.desc}</Text>
              </View>
              <Text style={{ color: '#7F93C6', fontSize: 20 }}>›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.foot}>
          Login integrado com Google (SSO) · Ambiente de demonstração{'\n'}
          Ao continuar você concorda com os Termos e a Política de Privacidade.
        </Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  logo: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: font.displayBold, fontSize: 27, color: '#fff', marginTop: 38, marginBottom: 8, lineHeight: 33 },
  lead: { fontSize: 13.5, color: '#AEBFE8', lineHeight: 20, marginBottom: 26, maxWidth: '92%' },
  gbtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: 15,
  },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  orLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,.14)' },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: 'rgba(255,255,255,.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.13)',
    borderRadius: 17,
    padding: 14,
  },
  roleIcon: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  foot: { marginTop: 26, textAlign: 'center', fontSize: 11, color: '#7F93C6', lineHeight: 18 },
});
