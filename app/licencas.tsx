import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, TextInput, Share, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Crypto from 'expo-crypto';
import { useTheme, font, spacing } from '@/theme/ThemeContext';
import { Card, ScreenHeader, EmptyState } from '@/components/ui';
import { ResponsiveScroll } from '@/components/ResponsiveScroll';
import { useAuth, OWNER_EMAIL } from '@/context/AuthContext';
import { dbIssueLicense, dbListLicenses, type DbLicense } from '@/services/db';

/** Gera um código legível e difícil de adivinhar: TRK-XXXX-XXXX (sem 0/O/1/I). */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode(): string {
  const bytes = Crypto.getRandomBytes(8);
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]);
  return `TRK-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}`;
}

const when = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function Licencas() {
  const { c } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const allowed = user?.email === OWNER_EMAIL;

  const [items, setItems] = useState<DbLicense[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [creating, setCreating] = useState(false);
  const [lastCode, setLastCode] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setItems(await dbListLicenses(200));
    } catch {
      setError('Não foi possível carregar os códigos. Verifique a internet.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { if (allowed) load(); }, [allowed, load]);

  const generate = useCallback(async () => {
    setError(null);
    setCreating(true);
    try {
      const code = newCode();
      await dbIssueLicense(code, note.trim() || null);
      setLastCode(code);
      setNote('');
      await load();
    } catch {
      setError('Não foi possível gerar o código agora. Tente de novo.');
    } finally {
      setCreating(false);
    }
  }, [note, load]);

  const share = useCallback((code: string) => {
    Share.share({
      message:
        `Seu código de ativação do Trackwise: ${code}\n\n` +
        `No app, toque em "Criar conta da minha empresa", crie sua senha, confirme o e-mail e informe este código.`,
    }).catch(() => {});
  }, []);

  const used = useMemo(() => items.filter((l) => l.used).length, [items]);

  if (!allowed) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center', padding: spacing.lg }}>
        <Card><EmptyState icon="lock-closed-outline" title="Sem permissão" subtitle="Esta tela é exclusiva da conta do produto." /></Card>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ResponsiveScroll refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={c.primary} />}>
        <ScreenHeader
          eyebrow="PRODUTO"
          title="Códigos de ativação"
          subtitle="Gere um código por cliente/venda"
          right={
            <Pressable style={[styles.back, { backgroundColor: c.surface, borderColor: c.line }]} onPress={() => router.back()} accessibilityLabel="Voltar">
              <Ionicons name="chevron-back" size={18} color={c.text} />
            </Pressable>
          }
        />

        <Card style={{ marginHorizontal: spacing.lg, marginBottom: 12 }}>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text, marginBottom: 8 }}>Gerar novo código</Text>
          <View style={[styles.search, { backgroundColor: c.surface2, borderColor: c.line }]}>
            <Ionicons name="pricetag-outline" size={16} color={c.muted2} />
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Para quem é? (ex.: Transportes Silva)"
              placeholderTextColor={c.muted2}
              style={{ flex: 1, color: c.text, fontFamily: font.bodyBold, fontSize: 13.5, paddingVertical: 10 }}
            />
          </View>
          <Pressable onPress={generate} disabled={creating} style={[styles.genBtn, { backgroundColor: c.primary }]}>
            {creating ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={{ color: '#fff', fontFamily: font.bodyBold, fontSize: 14 }}>Gerar código</Text>
              </>
            )}
          </Pressable>

          {lastCode ? (
            <View style={[styles.fresh, { borderColor: c.primary, backgroundColor: c.primarySoft }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, color: c.muted }}>Código gerado — toque para enviar ao cliente</Text>
                <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text, letterSpacing: 1 }}>{lastCode}</Text>
              </View>
              <Pressable onPress={() => share(lastCode)} style={[styles.shareBtn, { backgroundColor: c.primary }]}>
                <Ionicons name="share-social-outline" size={18} color="#fff" />
              </Pressable>
            </View>
          ) : null}
          {error ? <Text style={{ color: c.bad, fontFamily: font.bodyBold, fontSize: 12, marginTop: 10 }}>{error}</Text> : null}
        </Card>

        <Text style={{ marginHorizontal: spacing.lg, marginBottom: 8, color: c.muted, fontFamily: font.bodyBold, fontSize: 12 }}>
          {items.length} código(s) · {used} usado(s)
        </Text>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 20 }} color={c.primary} />
        ) : items.length === 0 ? (
          <View style={{ marginHorizontal: spacing.lg }}>
            <Card><EmptyState icon="pricetags-outline" title="Nenhum código ainda" subtitle="Gere o primeiro acima e envie ao seu cliente." /></Card>
          </View>
        ) : (
          <Card style={{ marginHorizontal: spacing.lg, marginBottom: 16 }}>
            {items.map((l, i) => (
              <View key={l.code} style={[styles.row, i > 0 && { borderTopColor: c.line, borderTopWidth: 1 }]}>
                <View style={[styles.rIcon, { backgroundColor: l.used ? c.surface2 : c.primarySoft }]}>
                  <Ionicons name={l.used ? 'checkmark-done' : 'pricetag-outline'} size={16} color={l.used ? c.muted : c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: c.text, letterSpacing: 0.5 }}>{l.code}</Text>
                  <Text style={{ fontSize: 11, color: c.muted, marginTop: 2 }}>
                    {l.note ? `${l.note} · ` : ''}{l.used ? `usado por ${l.usedByEmail ?? '—'}` : 'disponível'} · {when(l.createdAt)}
                  </Text>
                </View>
                {!l.used ? (
                  <Pressable onPress={() => share(l.code)} hitSlop={8} style={{ padding: 6 }}>
                    <Ionicons name="share-social-outline" size={18} color={c.primary} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </Card>
        )}
      </ResponsiveScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
  genBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, paddingVertical: 13, marginTop: 10 },
  fresh: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 12 },
  shareBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
