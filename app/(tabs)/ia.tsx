import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, font } from '@/theme/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { AssistantChat } from '@/components/AssistantChat';

/** Aba "IA": assistente da estrada + atalho para a avaliação de motoristas por IA. */
export default function IaTab() {
  const { c } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const canEvaluate = user?.role === 'admin' || user?.role === 'gestor';

  const top = canEvaluate ? (
    <Pressable
      onPress={() => router.push('/avaliacao' as any)}
      accessibilityRole="button"
      accessibilityLabel="Avaliar motoristas com IA"
      style={({ pressed }) => [{
        flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14,
        backgroundColor: c.primarySoft, marginBottom: 6,
      }, pressed && { opacity: 0.8 }]}
    >
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="ribbon" size={19} color={c.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.bodyBold, fontSize: 13.5, color: c.text }}>Avaliar motoristas com IA</Text>
        <Text style={{ fontSize: 11.5, color: c.muted }}>Nota por regras + análise e dicas escritas pela IA</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={c.primary} />
    </Pressable>
  ) : null;

  return <AssistantChat top={top} />;
}
