import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, font, spacing, radius } from '@/theme/ThemeContext';
import { Card, ScreenHeader } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth } from '@/context/AuthContext';
import { logEvent } from '@/services/audit';
import { CONTROLLER, PRIVACY_SECTIONS, PRIVACY_VERSION } from '@/legal/privacy';

/**
 * Política de Privacidade (LGPD). Três jeitos de chegar aqui:
 *  - pelo login (sem sessão): só leitura;
 *  - pelo Perfil: leitura + pedidos de direitos do titular;
 *  - obrigatório no 1º acesso / nova versão: a pessoa precisa aceitar para usar o app.
 */
export default function Privacidade() {
  const { c } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, needsPrivacy, acceptPrivacy, signOut } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (user && !needsPrivacy) logEvent('privacy.view'); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const accept = async () => {
    setSaving(true);
    setError(null);
    try {
      await acceptPrivacy();
      router.replace('/(tabs)');
    } catch {
      setError('Não foi possível registrar agora. Verifique a internet e tente de novo.');
    } finally {
      setSaving(false);
    }
  };

  const refuse = () =>
    Alert.alert('Sair do app?', 'Sem aceitar a política não é possível usar o Trackwise. Você pode ler com calma e entrar de novo quando quiser.', [
      { text: 'Continuar lendo', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: async () => { await signOut(); router.replace('/login'); } },
    ]);

  // Direitos do titular (art. 18): registra o pedido (o admin vê no registro de
  // atividades) e abre o e-mail para o encarregado já com o assunto preenchido.
  const request = (kind: 'data' | 'deletion') => {
    const isDel = kind === 'deletion';
    Alert.alert(
      isDel ? 'Pedir exclusão da conta' : 'Pedir cópia dos meus dados',
      isDel
        ? 'O pedido vai para o encarregado de dados da empresa. Seu acesso é desativado e os dados são apagados, exceto os que a lei manda guardar (fiscais, jornada, registros de acesso). Resposta em até 15 dias.'
        : 'O pedido vai para o encarregado de dados da empresa, que envia uma cópia dos seus dados em até 15 dias.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar pedido',
          onPress: async () => {
            await logEvent(isDel ? 'privacy.deletion_request' : 'privacy.data_request', user?.email ?? '');
            const subject = encodeURIComponent(isDel ? 'LGPD — pedido de exclusão de conta (Trackwise)' : 'LGPD — pedido de cópia dos meus dados (Trackwise)');
            const body = encodeURIComponent(isDel
              ? 'Olá, peço a exclusão da minha conta e dos meus dados pessoais no Trackwise, conforme o art. 18 da LGPD.'
              : 'Olá, peço uma cópia dos meus dados pessoais tratados pelo Trackwise, conforme o art. 18 da LGPD.');
            Linking.openURL(`mailto:${CONTROLLER.dpoEmail}?subject=${subject}&body=${body}`).catch(() =>
              Alert.alert('Pedido registrado', `Não achamos um app de e-mail. Seu pedido ficou registrado; se quiser, escreva para ${CONTROLLER.dpoEmail}.`),
            );
          },
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll>
        <ScreenHeader
          eyebrow="LGPD"
          title="Política de Privacidade"
          subtitle={`Versão ${PRIVACY_VERSION}`}
          right={needsPrivacy ? undefined : (
            <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityLabel="Voltar">
              <Ionicons name="chevron-back" size={18} color={c.text} />
            </Pressable>
          )}
        />

        {needsPrivacy ? (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 12, padding: 14, flexDirection: 'row', gap: 10, backgroundColor: c.primarySoft }}>
            <Ionicons name="shield-checkmark" size={20} color={c.primary} />
            <Text style={{ flex: 1, fontSize: 12.5, color: c.text, lineHeight: 18 }}>
              Antes de começar, leia como o Trackwise cuida dos seus dados. No fim da página, toque em "Li e concordo".
            </Text>
          </Card>
        ) : null}

        {PRIVACY_SECTIONS.map((s) => (
          <Card key={s.title} style={{ marginHorizontal: spacing.lg, marginBottom: 10, padding: 16 }}>
            <Text style={{ fontFamily: font.displayBold, fontSize: 14.5, color: c.text, marginBottom: 8 }}>{s.title}</Text>
            {s.body.map((p, i) => (
              <Text key={i} style={{ fontSize: 13, color: c.muted, lineHeight: 19.5, marginTop: i ? 7 : 0 }}>{p}</Text>
            ))}
          </Card>
        ))}

        {user && !needsPrivacy ? (
          <>
            <Text style={[styles.group, { color: c.muted }]}>Seus direitos</Text>
            <Card style={{ marginHorizontal: spacing.lg }}>
              <Row icon="download-outline" label="Pedir cópia dos meus dados" onPress={() => request('data')} />
              <Row icon="trash-outline" label="Pedir exclusão da minha conta" danger onPress={() => request('deletion')} top />
            </Card>
          </>
        ) : null}

        {user && needsPrivacy ? (
          <View style={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 16, marginTop: 6 }}>
            {error ? <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12, marginBottom: 8 }}>{error}</Text> : null}
            <Pressable style={[styles.accept, { backgroundColor: c.primary }, saving && { opacity: 0.6 }]} onPress={accept} disabled={saving} accessibilityRole="button">
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 15 }}>Li e concordo</Text>}
            </Pressable>
            <Pressable onPress={refuse} style={{ alignItems: 'center', paddingVertical: 12 }} disabled={saving}>
              <Text style={{ color: c.muted, fontFamily: font.bodyBold, fontSize: 13 }}>Não concordo — sair</Text>
            </Pressable>
          </View>
        ) : <View style={{ height: 24 }} />}
      </ResponsiveScroll>
    </View>
  );
}

function Row({ icon, label, onPress, danger, top }: { icon: any; label: string; onPress: () => void; danger?: boolean; top?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.row, top && { borderTopColor: c.line, borderTopWidth: 1 }]} accessibilityRole="button">
      <View style={[styles.rIcon, { backgroundColor: danger ? c.badSoft : c.primarySoft }]}>
        <Ionicons name={icon} size={17} color={danger ? c.bad : c.primary} />
      </View>
      <Text style={{ flex: 1, fontFamily: font.bodyBold, fontSize: 13, color: danger ? c.bad : c.text }}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={c.muted2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  group: { fontSize: 11.5, fontFamily: font.bodyBold, marginHorizontal: spacing.lg + 4, marginTop: 8, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  rIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  accept: { borderRadius: radius.lg, paddingVertical: 15, alignItems: 'center' },
});
